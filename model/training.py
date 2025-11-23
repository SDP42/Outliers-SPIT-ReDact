from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple

import holidays
import joblib
import numpy as np
import os
import pandas as pd
from prophet import Prophet
from scipy.special import boxcox, inv_boxcox
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from statsmodels.tsa.statespace.sarimax import SARIMAX

from utils.metrics import evaluate_forecast

try:
    from xgboost import XGBRegressor
except ImportError:  # pragma: no cover - optional dependency
    XGBRegressor = None


DEFAULT_LAGS: Tuple[int, ...] = (7, 14, 28)
DEFAULT_ROLL_WINDOWS: Tuple[int, ...] = (7, 30)


@dataclass
class TrainedModel:
    """Container for a trained model and its metadata."""

    name: str
    model_type: str  # "arima", "prophet", "rf", "xgb"
    model: Any
    target_col: str = "total_amount"
    feature_cols: Optional[List[str]] = None
    scaler: Optional[StandardScaler] = None
    transform: Optional[str] = None  # None, "log", "boxcox"
    boxcox_lambda: Optional[float] = None
    lags: Tuple[int, ...] = DEFAULT_LAGS
    roll_windows: Tuple[int, ...] = DEFAULT_ROLL_WINDOWS


def build_features(
    daily_df: pd.DataFrame,
    target_col: str = "total_amount",
    lags: Tuple[int, ...] = DEFAULT_LAGS,
    roll_windows: Tuple[int, ...] = DEFAULT_ROLL_WINDOWS,
    country_code: str = "IN",
) -> Tuple[pd.DataFrame, pd.Series]:
    """Create supervised-learning features from a daily aggregate series.

    The input dataframe must be indexed by a `DatetimeIndex` at daily
    frequency and contain the target column.
    """
    if not isinstance(daily_df.index, pd.DatetimeIndex):
        raise ValueError("daily_df must be indexed by a DatetimeIndex.")

    df = daily_df.copy()
    df = df.sort_index().asfreq("D")

    # Interpolate short gaps in the target for robustness.
    df[target_col] = df[target_col].interpolate(method="time")

    # Lag features.
    for lag in lags:
        df[f"lag_{lag}"] = df[target_col].shift(lag)

    # Rolling statistics.
    for w in roll_windows:
        df[f"roll_mean_{w}"] = df[target_col].rolling(w).mean()
        df[f"roll_std_{w}"] = df[target_col].rolling(w).std()

    # Calendar / seasonality features.
    idx = df.index
    df["dow"] = idx.dayofweek
    df["month"] = idx.month
    df["is_weekend"] = (df["dow"] >= 5).astype(int)
    df["is_month_start"] = idx.is_month_start.astype(int)
    df["is_month_end"] = idx.is_month_end.astype(int)

    # Holiday-based features for India.
    years = sorted({d.year for d in idx})
    ind_holidays = holidays.country_holidays("IN", years=years)

    df["is_holiday"] = idx.to_series().apply(lambda d: int(d in ind_holidays)).values
    df["is_pre_holiday"] = idx.to_series().apply(
        lambda d: int(d + pd.Timedelta(days=1) in ind_holidays)
    ).values
    df["is_post_holiday"] = idx.to_series().apply(
        lambda d: int(d - pd.Timedelta(days=1) in ind_holidays)
    ).values

    # Drop initial rows where lags/rolling windows are not defined.
    df = df.dropna(subset=[target_col] + [c for c in df.columns if c.startswith("lag_")])

    y = df[target_col].copy()

    # Use only engineered features that can also be constructed for future
    # dates inside the forecasting module. This excludes raw aggregate
    # columns such as ``total_quantity`` or ``avg_price`` that are
    # unavailable for unseen horizons.
    allowed_prefixes = ("lag_", "roll_mean_", "roll_std_")
    allowed_others = {
        "dow",
        "month",
        "is_weekend",
        "is_month_start",
        "is_month_end",
        "is_holiday",
        "is_pre_holiday",
        "is_post_holiday",
    }

    feature_cols = [
        c
        for c in df.columns
        if c != target_col
        and (
            c.startswith(allowed_prefixes)
            or c in allowed_others
        )
    ]

    X = df[feature_cols].copy()

    return X, y


def _build_prophet_model(country_code: str = "IN") -> Prophet:
    m = Prophet(
        daily_seasonality=True,
        weekly_seasonality=True,
        yearly_seasonality=True,
        seasonality_mode="additive",
    )
    m.add_country_holidays(country_name=country_code)
    return m


def evaluate_and_train_arima(
    series: pd.Series,
    forecast_horizon: int = 28,
    order: Tuple[int, int, int] = (1, 1, 1),
    seasonal_order: Tuple[int, int, int, int] = (1, 1, 1, 7),
) -> Tuple[TrainedModel, Dict[str, float]]:
    """Backtest and then refit a SARIMA model on the full series."""
    series = series.sort_index()
    if len(series) <= forecast_horizon:
        raise ValueError("Series too short for the requested forecast horizon.")

    train = series.iloc[:-forecast_horizon]
    test = series.iloc[-forecast_horizon:]

    model = SARIMAX(
        train,
        order=order,
        seasonal_order=seasonal_order,
        enforce_stationarity=False,
        enforce_invertibility=False,
    )
    res = model.fit(disp=False)
    pred = res.forecast(steps=forecast_horizon)
    metrics = evaluate_forecast(test.values, pred.values)

    # Refit on full data for production use.
    final_model = SARIMAX(
        series,
        order=order,
        seasonal_order=seasonal_order,
        enforce_stationarity=False,
        enforce_invertibility=False,
    ).fit(disp=False)

    trained = TrainedModel(
        name="SARIMA(1,1,1)x(1,1,1,7)",
        model_type="arima",
        model=final_model,
        target_col=series.name or "total_amount",
    )
    return trained, metrics


def evaluate_and_train_prophet(
    series: pd.Series,
    forecast_horizon: int = 28,
    country_code: str = "IN",
) -> Tuple[TrainedModel, Dict[str, float]]:
    """Backtest and then refit a Prophet model on the full series."""
    series = series.sort_index()
    if len(series) <= forecast_horizon:
        raise ValueError("Series too short for the requested forecast horizon.")

    df = series.reset_index()
    df.columns = ["ds", "y"]

    train_df = df.iloc[:-forecast_horizon]
    test_df = df.iloc[-forecast_horizon:]

    m = _build_prophet_model(country_code=country_code)
    m.fit(train_df)

    future = m.make_future_dataframe(periods=forecast_horizon, freq="D")
    forecast = m.predict(future)
    y_pred = forecast["yhat"].iloc[-forecast_horizon:]

    metrics = evaluate_forecast(test_df["y"].values, y_pred.values)

    # Refit on full data.
    m_full = _build_prophet_model(country_code=country_code)
    m_full.fit(df)

    trained = TrainedModel(
        name="Prophet",
        model_type="prophet",
        model=m_full,
        target_col="y",
    )
    return trained, metrics


def evaluate_and_train_tree_model(
    X: pd.DataFrame,
    y: pd.Series,
    forecast_horizon: int,
    model_type: str,
) -> Tuple[TrainedModel, Dict[str, float]]:
    """Backtest and refit a tree-based regressor (RF or XGBoost)."""
    if len(y) <= forecast_horizon:
        raise ValueError("Not enough samples for the requested forecast horizon.")

    train_X, test_X = X.iloc[:-forecast_horizon], X.iloc[-forecast_horizon:]
    train_y, test_y = y.iloc[:-forecast_horizon], y.iloc[-forecast_horizon:]

    scaler = StandardScaler()
    train_X_scaled = scaler.fit_transform(train_X)
    test_X_scaled = scaler.transform(test_X)

    if model_type == "rf":
        base_model = RandomForestRegressor(
            n_estimators=500,
            max_depth=None,
            min_samples_leaf=2,
            n_jobs=-1,
            random_state=42,
        )
    elif model_type == "xgb":
        if XGBRegressor is None:
            raise ImportError(
                "xgboost is not installed. Please install it to use the XGBoost model."
            )
        base_model = XGBRegressor(
            n_estimators=600,
            learning_rate=0.05,
            max_depth=6,
            subsample=0.8,
            colsample_bytree=0.8,
            objective="reg:squarederror",
            tree_method="hist",
            random_state=42,
        )
    else:
        raise ValueError(f"Unsupported model_type: {model_type}")

    base_model.fit(train_X_scaled, train_y.values)
    preds = base_model.predict(test_X_scaled)
    metrics = evaluate_forecast(test_y.values, preds)

    # Refit on full data for production.
    full_scaler = StandardScaler()
    full_X_scaled = full_scaler.fit_transform(X)

    if model_type == "rf":
        final_model = RandomForestRegressor(
            n_estimators=500,
            max_depth=None,
            min_samples_leaf=2,
            n_jobs=-1,
            random_state=42,
        )
        name = "RandomForest"
    else:
        final_model = XGBRegressor(
            n_estimators=600,
            learning_rate=0.05,
            max_depth=6,
            subsample=0.8,
            colsample_bytree=0.8,
            objective="reg:squarederror",
            tree_method="hist",
            random_state=42,
        )
        name = "XGBoost"

    final_model.fit(full_X_scaled, y.values)

    trained = TrainedModel(
        name=name,
        model_type=model_type,
        model=final_model,
        target_col=y.name or "total_amount",
        feature_cols=list(X.columns),
        scaler=full_scaler,
    )
    return trained, metrics


def train_and_select_models(
    daily_df: pd.DataFrame,
    target_col: str = "total_amount",
    forecast_horizon: int = 28,
    country_code: str = "IN",
    use_xgboost: bool = True,
) -> Tuple[TrainedModel, Dict[str, Dict[str, float]]]:
    """Train ARIMA, Prophet, RF, (optionally XGBoost) and select best by SMAPE."""
    series = daily_df[target_col].astype(float).copy()

    results: Dict[str, Dict[str, float]] = {}
    trained_models: Dict[str, TrainedModel] = {}

    # ARIMA / SARIMA
    arima_model, arima_metrics = evaluate_and_train_arima(
        series, forecast_horizon=forecast_horizon
    )
    trained_models["arima"] = arima_model
    results["arima"] = arima_metrics

    # Prophet
    prophet_model, prophet_metrics = evaluate_and_train_prophet(
        series, forecast_horizon=forecast_horizon, country_code=country_code
    )
    trained_models["prophet"] = prophet_model
    results["prophet"] = prophet_metrics

    # Tree-based models (RF and optionally XGBoost) on engineered features.
    X, y = build_features(daily_df, target_col=target_col, country_code=country_code)

    rf_model, rf_metrics = evaluate_and_train_tree_model(
        X, y, forecast_horizon=forecast_horizon, model_type="rf"
    )
    trained_models["rf"] = rf_model
    results["rf"] = rf_metrics

    if use_xgboost and XGBRegressor is not None:
        try:
            xgb_model, xgb_metrics = evaluate_and_train_tree_model(
                X, y, forecast_horizon=forecast_horizon, model_type="xgb"
            )
            trained_models["xgb"] = xgb_model
            results["xgb"] = xgb_metrics
        except ImportError:
            pass

    # Select best by SMAPE.
    best_key = min(results.keys(), key=lambda k: results[k]["smape"])
    best_model = trained_models[best_key]

    return best_model, results


def save_model(model: TrainedModel, filepath: str) -> None:
    """Persist the trained model to disk using joblib."""
    os_dir = os.path.dirname(filepath)
    if os_dir and not os.path.exists(os_dir):
        os.makedirs(os_dir, exist_ok=True)
    joblib.dump(model, filepath)


def load_model(filepath: str) -> TrainedModel:
    """Load a previously persisted TrainedModel from disk."""
    return joblib.load(filepath)
