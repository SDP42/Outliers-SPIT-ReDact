import argparse
import json
import os
from pathlib import Path

import pandas as pd

from data.cleaning import load_and_clean_sales
from model.forecast import generate_forecast
from model.training import save_model, train_and_select_models


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "ChainForecast: end-to-end sales forecasting "
            "(cleaning, feature engineering, model training, and forecasting)."
        )
    )
    parser.add_argument(
        "--data_path",
        type=str,
        required=True,
        help="Path to the raw sales dataset (CSV or Excel).",
    )
    parser.add_argument(
        "--date_col",
        type=str,
        default="date",
        help="Name of the date column in the raw dataset.",
    )
    parser.add_argument(
        "--quantity_col",
        type=str,
        default="quantity",
        help="Name of the quantity column in the raw dataset.",
    )
    parser.add_argument(
        "--price_col",
        type=str,
        default="price",
        help="Name of the price column in the raw dataset.",
    )
    parser.add_argument(
        "--invoice_id_col",
        type=str,
        default="invoice_id",
        help="Name of the invoice ID column in the raw dataset.",
    )
    parser.add_argument(
        "--forecast_horizon",
        type=int,
        default=28,
        help="Forecast horizon in days (default: 28).",
    )
    parser.add_argument(
        "--country_code",
        type=str,
        default="IN",
        help="Country code for holidays (default: IN).",
    )
    parser.add_argument(
        "--use_xgboost",
        action="store_true",
        help="Include XGBoost model in the model selection.",
    )
    parser.add_argument(
        "--output_dir",
        type=str,
        default="outputs",
        help="Directory to store cleaned data, aggregates, metrics and forecast.",
    )
    return parser.parse_args()


def ensure_dir(path: str) -> None:
    os.makedirs(path, exist_ok=True)


def main() -> None:
    args = parse_args()

    output_dir = Path(args.output_dir)
    ensure_dir(str(output_dir))

    # 1. Data cleaning and aggregation.
    cleaned, daily_agg, weekly_agg = load_and_clean_sales(
        filepath=args.data_path,
        date_col=args.date_col,
        quantity_col=args.quantity_col,
        price_col=args.price_col,
        invoice_id_col=args.invoice_id_col,
    )

    # Save cleaned and aggregated data.
    cleaned_path = output_dir / "cleaned_transactions.csv"
    daily_path = output_dir / "daily_aggregated.csv"
    weekly_path = output_dir / "weekly_aggregated.csv"

    cleaned.to_csv(cleaned_path, index=False)
    daily_agg.to_csv(daily_path)
    weekly_agg.to_csv(weekly_path)

    # 2–3. Feature engineering is handled inside training; train and select models.
    best_model, metrics = train_and_select_models(
        daily_df=daily_agg,
        target_col="total_amount",
        forecast_horizon=args.forecast_horizon,
        country_code=args.country_code,
        use_xgboost=args.use_xgboost,
    )

    # Save model selection metrics.
    metrics_path = output_dir / "model_metrics.json"
    with metrics_path.open("w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    # Persist the best model.
    model_path = Path("model") / "best_model.pkl"
    save_model(best_model, str(model_path))

    # 4. Generate forecast with confidence intervals when available.
    forecast_df = generate_forecast(
        trained=best_model,
        daily_df=daily_agg,
        periods=args.forecast_horizon,
        country_code=args.country_code,
    )

    forecast_path = output_dir / "forecast_4_weeks.csv"
    forecast_df.to_csv(forecast_path, index=False)

    # Log minimal summary to stdout.
    print("Cleaned data saved to:", cleaned_path)
    print("Daily aggregates saved to:", daily_path)
    print("Weekly aggregates saved to:", weekly_path)
    print("Model metrics saved to:", metrics_path)
    print("Best model saved to:", model_path)
    print("Forecast saved to:", forecast_path)


if __name__ == "__main__":
    main()
