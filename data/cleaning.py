import os
from typing import Tuple

import numpy as np
import pandas as pd


def load_and_clean_sales(
    filepath: str,
    date_col: str = "date",
    quantity_col: str = "quantity",
    price_col: str = "price",
    invoice_id_col: str = "invoice_id",
    parse_dates: bool = True,
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """Load raw sales data, clean it, and aggregate to daily and weekly level.

    The function is designed to work with a transactional dataset containing at least
    the following columns: invoice_id, customer_id, date, product_id, quantity, price.

    Cleaning steps
    -------------
    - Parse and normalize dates.
    - Remove rows with missing core fields (date, quantity, price).
    - Coerce quantity and price to numeric and drop invalid rows.
    - Remove negative quantities (returns) and negative prices.
    - Drop duplicate rows.
    - Create `total_amount = quantity * price`.

    Aggregations
    ------------
    - Daily aggregation: total_quantity, average price, and total_amount per day.
    - Weekly aggregation: total_quantity and total_amount resampled weekly.

    Parameters
    ----------
    filepath : str
        Path to the input file (CSV or Excel).
    date_col : str
        Name of the date column.
    quantity_col : str
        Name of the quantity column.
    price_col : str
        Name of the price column.
    invoice_id_col : str
        Name of the invoice ID column (kept for reference, not used in aggregation).
    parse_dates : bool
        Whether to parse the date column as datetimes.

    Returns
    -------
    cleaned : pd.DataFrame
        Cleaned transactional-level data with `total_amount` column.
    daily_agg : pd.DataFrame
        Daily aggregated data indexed by date.
    weekly_agg : pd.DataFrame
        Weekly aggregated data indexed by week-end date.
    """
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Input file not found: {filepath}")

    # Basic flexible loader: CSV by default, Excel fallback.
    if filepath.lower().endswith(".csv"):
        df = pd.read_csv(filepath)
    else:
        df = pd.read_excel(filepath)

    if parse_dates:
        df[date_col] = pd.to_datetime(df[date_col], errors="coerce")

    # Drop rows with invalid/missing core fields.
    core_cols = [date_col, quantity_col, price_col]
    df = df.dropna(subset=core_cols)

    # Coerce numeric fields.
    df[quantity_col] = pd.to_numeric(df[quantity_col], errors="coerce")
    df[price_col] = pd.to_numeric(df[price_col], errors="coerce")
    df = df.dropna(subset=[quantity_col, price_col])

    # Remove rows with non-positive quantity or negative price.
    df = df[(df[quantity_col] > 0) & (df[price_col] >= 0)]

    # Remove duplicate rows.
    df = df.drop_duplicates()

    # Compute total amount.
    df["total_amount"] = df[quantity_col] * df[price_col]

    # Normalize dates to day-level (strip time component).
    df[date_col] = df[date_col].dt.to_period("D").dt.to_timestamp()

    # Daily aggregation.
    daily_agg = (
        df.groupby(date_col, as_index=False)
        .agg(
            {
                quantity_col: "sum",
                price_col: "mean",
                "total_amount": "sum",
            }
        )
        .rename(
            columns={
                quantity_col: "total_quantity",
                price_col: "avg_price",
            }
        )
    )

    daily_agg = daily_agg.sort_values(date_col).set_index(date_col)

    # Ensure continuous daily index for downstream models.
    daily_agg = daily_agg.asfreq("D")

    # Forward-fill gaps for quantity and total_amount (rare if data is dense).
    if "total_quantity" in daily_agg.columns:
        daily_agg["total_quantity"] = daily_agg["total_quantity"].fillna(0.0)
    if "total_amount" in daily_agg.columns:
        daily_agg["total_amount"] = daily_agg["total_amount"].fillna(0.0)

    # Weekly aggregation on total quantity and total amount.
    weekly_agg = (
        daily_agg[["total_quantity", "total_amount"]]
        .resample("W")
        .sum()
    )

    return df, daily_agg, weekly_agg
