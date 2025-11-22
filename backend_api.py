from pathlib import Path
from typing import Any, Dict, List

import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from blockchain.hashing import merkle_root_from_rows, sha256_file
from crm.offers import attach_offers
from crm.rfm import RFMConfig, compute_rfm
from model.forecast import generate_forecast_from_date, _build_single_step_features
from model.training import DEFAULT_LAGS, DEFAULT_ROLL_WINDOWS, TrainedModel, load_model


BASE_DIR = Path(__file__).resolve().parent
OUTPUTS_DIR = BASE_DIR / "outputs"
MODEL_DIR = BASE_DIR / "model"


app = FastAPI(title="ChainForecast Backend", version="1.0.0")

# Allow the React dev server (and optionally other origins) to access the API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for development; tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _load_forecast() -> pd.DataFrame:
    path = OUTPUTS_DIR / "forecast_4_weeks.csv"
    if not path.exists():
        raise FileNotFoundError("Forecast file not found. Run main.py to generate it.")
    return pd.read_csv(path, parse_dates=["date"])


def _load_cleaned_transactions() -> pd.DataFrame:
    path = OUTPUTS_DIR / "cleaned_transactions.csv"
    if not path.exists():
        raise FileNotFoundError("Cleaned transactions not found. Run main.py first.")
    return pd.read_csv(path, parse_dates=["InvoiceDate"])


def _load_daily_aggregated() -> pd.DataFrame:
    path = OUTPUTS_DIR / "daily_aggregated.csv"
    if not path.exists():
        raise FileNotFoundError("Daily aggregated data not found. Run main.py first.")
    df = pd.read_csv(path, parse_dates=["InvoiceDate"])
    df = df.set_index("InvoiceDate").sort_index().asfreq("D")
    return df


def _load_best_model() -> TrainedModel:
    path = MODEL_DIR / "best_model.pkl"
    if not path.exists():
        raise FileNotFoundError("Best model not found. Run main.py to train models.")
    return load_model(str(path))


@app.get("/forecast")
async def get_forecast() -> List[Dict[str, Any]]:
    """Return the precomputed 4-week forecast as JSON."""
    try:
        df = _load_forecast()
    except FileNotFoundError as e:
        raise HTTPException(status_code=500, detail=str(e)) from e

    df["date"] = df["date"].dt.strftime("%Y-%m-%d")
    return df.to_dict(orient="records")


@app.get("/crm")
async def get_crm_segments() -> List[Dict[str, Any]]:
    """Return RFM segmentation table for all customers."""
    try:
        tx = _load_cleaned_transactions()
    except FileNotFoundError as e:
        raise HTTPException(status_code=500, detail=str(e)) from e

    rfm = compute_rfm(tx, config=RFMConfig())
    rfm = rfm.reset_index().rename(columns={"Customer ID": "customer_id"})

    # Convert any timestamps to ISO for JSON.
    if "last_purchase" in rfm.columns:
        rfm["last_purchase"] = pd.to_datetime(rfm["last_purchase"]).dt.strftime(
            "%Y-%m-%d"
        )

    return rfm.to_dict(orient="records")


@app.get("/offers")
async def get_offers() -> List[Dict[str, Any]]:
    """Return customers with RFM segmentation and recommended offers."""
    try:
        tx = _load_cleaned_transactions()
    except FileNotFoundError as e:
        raise HTTPException(status_code=500, detail=str(e)) from e

    rfm = compute_rfm(tx, config=RFMConfig())
    rfm_offers = attach_offers(rfm)
    rfm_offers = rfm_offers.reset_index().rename(columns={"Customer ID": "customer_id"})

    if "last_purchase" in rfm_offers.columns:
        rfm_offers["last_purchase"] = pd.to_datetime(
            rfm_offers["last_purchase"]
        ).dt.strftime("%Y-%m-%d")

    return rfm_offers.to_dict(orient="records")


@app.get("/hash")
async def get_hashes() -> Dict[str, str]:
    """Return SHA-256 file hash and Merkle root for cleaned transactions."""
    path = OUTPUTS_DIR / "cleaned_transactions.csv"
    if not path.exists():
        raise HTTPException(
            status_code=500,
            detail="Cleaned transactions not found. Run main.py first.",
        )

    file_hash = sha256_file(str(path))
    df = pd.read_csv(path)
    merkle_root = merkle_root_from_rows(df)

    return {"file_sha256": file_hash, "merkle_root": merkle_root}


@app.get("/forecast_from_date")
async def forecast_from_date(
    date: str = Query(..., description="Start date (YYYY-MM-DD) for the 4-week forecast"),
    periods: int = Query(28, ge=1, le=60, description="Forecast horizon in days"),
) -> Dict[str, Any]:
    """Forecast from a selected date and return simple explanations of drivers.

    The endpoint uses the saved best model and the daily aggregated series.
    For tree-based models, it truncates history to the selected date and
    performs a recursive forecast. Explanations are heuristic and highlight
    whether predicted values are primarily driven by recent demand levels,
    calendar seasonality, or holiday effects.
    """
    try:
        start_date = pd.to_datetime(date).normalize()
    except Exception as exc:  # pragma: no cover - defensive
        raise HTTPException(status_code=400, detail="Invalid date format.") from exc

    try:
        daily = _load_daily_aggregated()
        model = _load_best_model()
    except FileNotFoundError as e:
        raise HTTPException(status_code=500, detail=str(e)) from e

    # Clamp start_date to available history.
    min_date = daily.index.min()
    max_date = daily.index.max()
    if start_date < min_date:
        start_date = min_date
    if start_date > max_date:
        start_date = max_date

    try:
        forecast_df = generate_forecast_from_date(
            trained=model,
            daily_df=daily,
            start_date=start_date,
            periods=periods,
            country_code="IN",
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    # Build heuristic explanations per forecasted date.
    series = daily[model.target_col].astype(float).copy()
    series = series.sort_index().asfreq("D").interpolate(method="time")
    recent_mean = series.tail(28).mean()

    explanations: List[Dict[str, Any]] = []
    for _, row in forecast_df.iterrows():
        forecast_date = pd.to_datetime(row["date"]).normalize()

        # Create the same feature view used by tree models to reason about drivers.
        try:
            feats = _build_single_step_features(
                history=series,
                forecast_date=forecast_date,
                lags=model.lags if hasattr(model, "lags") else DEFAULT_LAGS,
                roll_windows=model.roll_windows if hasattr(model, "roll_windows") else DEFAULT_ROLL_WINDOWS,
                country_code="IN",
            )
        except ValueError:
            feats = None

        reasons = []

        if feats is not None:
            f = feats.iloc[0]
            # Recent demand vs average.
            lag7 = f.get("lag_7", recent_mean)
            if lag7 > recent_mean * 1.1:
                reasons.append("Recent demand has been stronger than average in the last week.")
            elif lag7 < recent_mean * 0.9:
                reasons.append("Recent demand has been softer than the longer-term average.")
            else:
                reasons.append("Recent demand is close to the typical level.")

            # Seasonality: weekend / month.
            if f.get("is_weekend", 0) == 1:
                reasons.append("Weekend effect based on historical weekend behavior.")

            month = int(f.get("month", forecast_date.month))
            if month in {11, 12}:
                reasons.append("Year-end seasonal uplift in November/December.")
            elif month in {1, 2}:
                reasons.append("Early-year seasonality where demand is usually lower.")

            # Holidays.
            if f.get("is_holiday", 0) == 1:
                reasons.append("Sales uplift expected around a public holiday.")
            elif f.get("is_pre_holiday", 0) == 1:
                reasons.append("Pre-holiday stock-up behavior observed historically.")
            elif f.get("is_post_holiday", 0) == 1:
                reasons.append("Post-holiday normalization of demand.")

        explanations.append(
            {
                "date": forecast_date.strftime("%Y-%m-%d"),
                "reason": " ".join(reasons) if reasons else "Driven by historical sales patterns.",
            }
        )

    forecast_df["date"] = pd.to_datetime(forecast_df["date"]).dt.strftime("%Y-%m-%d")

    return {
        "start_date": start_date.strftime("%Y-%m-%d"),
        "model_type": model.model_type,
        "points": forecast_df.to_dict(orient="records"),
        "explanations": explanations,
    }


# Simple health endpoint
@app.get("/")
async def root() -> Dict[str, str]:
    return {"status": "ok", "message": "ChainForecast backend running"}
