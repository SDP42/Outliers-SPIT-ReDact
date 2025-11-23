from typing import Tuple

import holidays
import numpy as np
import pandas as pd

from model.training import DEFAULT_LAGS, DEFAULT_ROLL_WINDOWS, TrainedModel


def _forecast_with_arima(trained: TrainedModel, periods: int) -> pd.DataFrame:
    res = trained.model.get_forecast(steps=periods)
    mean_forecast = res.predicted_mean
    conf_int = res.conf_int(alpha=0.05)

    df = pd.DataFrame(
        {
            "date": mean_forecast.index,
            "yhat": mean_forecast.values,
            "yhat_lower": conf_int.iloc[:, 0].values,
            "yhat_upper": conf_int.iloc[:, 1].values,
        }
    )
    return df


def _forecast_with_prophet(trained: TrainedModel, periods: int) -> pd.DataFrame:
    future = trained.model.make_future_dataframe(periods=periods, freq="D")
    forecast = trained.model.predict(future)
    tail = forecast.tail(periods)
    df = tail[["ds", "yhat", "yhat_lower", "yhat_upper"]].rename(
        columns={"ds": "date"}
    )
    return df


def _build_single_step_features(
    history: pd.Series,
    forecast_date: pd.Timestamp,
    lags: Tuple[int, ...] = DEFAULT_LAGS,
    roll_windows: Tuple[int, ...] = DEFAULT_ROLL_WINDOWS,
    country_code: str = "IN",
) -> pd.DataFrame:
    """Build features for a single future date using historical values only."""
    s = history.sort_index().asfreq("D")
    s = s.interpolate(method="time")

    data = {}

    # Lag-based features: value at (forecast_date - lag).
    for lag in lags:
        lag_date = forecast_date - pd.Timedelta(days=lag)
        if lag_date not in s.index:
            raise ValueError("Insufficient history to compute lag features.")
        data[f"lag_{lag}"] = float(s.loc[lag_date])

    # Rolling windows ending at the previous day.
    window_end = forecast_date - pd.Timedelta(days=1)
    for w in roll_windows:
        window_start = window_end - pd.Timedelta(days=w - 1)
        window_slice = s.loc[window_start:window_end]
        if len(window_slice) < w:
            raise ValueError("Insufficient history to compute rolling features.")
        data[f"roll_mean_{w}"] = float(window_slice.mean())
        data[f"roll_std_{w}"] = float(window_slice.std(ddof=0))

    # Calendar features.
    dow = forecast_date.dayofweek
    data["dow"] = dow
    data["month"] = forecast_date.month
    data["is_weekend"] = int(dow >= 5)
    data["is_month_start"] = int(forecast_date.is_month_start)
    data["is_month_end"] = int(forecast_date.is_month_end)

    # Holiday features.
    years = [forecast_date.year - 1, forecast_date.year, forecast_date.year + 1]
    ind_holidays = holidays.country_holidays("IN", years=years)

    data["is_holiday"] = int(forecast_date in ind_holidays)
    data["is_pre_holiday"] = int(
        forecast_date + pd.Timedelta(days=1) in ind_holidays
    )
    data["is_post_holiday"] = int(
        forecast_date - pd.Timedelta(days=1) in ind_holidays
    )

    return pd.DataFrame([data], index=[forecast_date])


def _forecast_with_tree_model(
    trained: TrainedModel,
    daily_df: pd.DataFrame,
    periods: int,
    country_code: str = "IN",
) -> pd.DataFrame:
    """Multi-step recursive forecast for tree-based models.

    Confidence intervals are not provided for tree-based models and will be
    returned as NaN.
    """
    if trained.feature_cols is None or trained.scaler is None:
        raise ValueError("Trained tree model is missing feature_cols or scaler.")

    if not isinstance(daily_df.index, pd.DatetimeIndex):
        raise ValueError("daily_df must be indexed by a DatetimeIndex.")

    series = daily_df[trained.target_col].astype(float).copy()
    series = series.sort_index().asfreq("D")
    series = series.interpolate(method="time")

    predictions_dates = []
    predictions_values = []

    forecast_date = series.index.max() + pd.Timedelta(days=1)

    for _ in range(periods):
        features = _build_single_step_features(
            series,
            forecast_date,
            lags=trained.lags,
            roll_windows=trained.roll_windows,
            country_code=country_code,
        )
        X_next = features[trained.feature_cols]
        X_scaled = trained.scaler.transform(X_next)
        y_pred = float(trained.model.predict(X_scaled)[0])

        predictions_dates.append(forecast_date)
        predictions_values.append(y_pred)

        # Update history with the new prediction for recursive forecasting.
        series.loc[forecast_date] = y_pred
        forecast_date = forecast_date + pd.Timedelta(days=1)

    df = pd.DataFrame(
        {
            "date": predictions_dates,
            "yhat": np.array(predictions_values, dtype=float),
            "yhat_lower": np.nan,
            "yhat_upper": np.nan,
        }
    )
    return df


def generate_forecast(
    trained: TrainedModel,
    daily_df: pd.DataFrame,
    periods: int = 28,
    country_code: str = "IN",
) -> pd.DataFrame:
    """Generate a forecast for the specified number of periods.

    For ARIMA and Prophet models, confidence intervals are populated when
    available. For tree-based models, lower and upper bounds are NaN.
    """
    if trained.model_type == "arima":
        return _forecast_with_arima(trained, periods=periods)
    if trained.model_type == "prophet":
        return _forecast_with_prophet(trained, periods=periods)
    if trained.model_type in {"rf", "xgb"}:
        return _forecast_with_tree_model(
            trained, daily_df=daily_df, periods=periods, country_code=country_code
        )

    raise ValueError(f"Unsupported model_type: {trained.model_type}")


def generate_forecast_from_date(
    trained: TrainedModel,
    daily_df: pd.DataFrame,
    start_date: pd.Timestamp,
    periods: int = 28,
    country_code: str = "IN",
) -> pd.DataFrame:
    """Generate a forecast for the specified horizon starting from `start_date`.

    For tree-based models, this truncates the daily aggregates up to
    `start_date` and then performs recursive multi-step forecasting
    exactly as in `_forecast_with_tree_model`.

    For ARIMA/Prophet models, this currently falls back to
    `generate_forecast`, which forecasts from the end of the series;
    the primary interactive use-case is tree-based models where
    per-date scenario analysis is most useful.
    """
    if not isinstance(daily_df.index, pd.DatetimeIndex):
        raise ValueError("daily_df must be indexed by a DatetimeIndex.")

    daily_df = daily_df.sort_index().asfreq("D")

    # Use history up to and including the chosen start_date.
    history = daily_df.loc[: start_date].copy()
    if history.empty:
        raise ValueError("No history available up to the selected start_date.")

    if trained.model_type in {"rf", "xgb"}:
        return _forecast_with_tree_model(
            trained, daily_df=history, periods=periods, country_code=country_code
        )

    # Fallback for non-tree models: standard forecast from end of series.
    return generate_forecast(
        trained=trained,
        daily_df=daily_df,
        periods=periods,
        country_code=country_code,
    )
