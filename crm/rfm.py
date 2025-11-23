from dataclasses import dataclass
from typing import Dict, Optional, Tuple

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler


@dataclass
class RFMConfig:
    customer_id_col: str = "Customer ID"
    invoice_id_col: str = "Invoice"
    date_col: str = "InvoiceDate"
    monetary_col: str = "total_amount"


def compute_rfm(
    transactions: pd.DataFrame,
    config: Optional[RFMConfig] = None,
    reference_date: Optional[pd.Timestamp] = None,
) -> pd.DataFrame:
    """Compute classic RFM metrics and segment labels.

    Parameters
    ----------
    transactions : pd.DataFrame
        Cleaned transactional data (e.g. `outputs/cleaned_transactions.csv`).
    config : RFMConfig, optional
        Column configuration; defaults to Online Retail II style.
    reference_date : pd.Timestamp, optional
        Date used to compute recency (defaults to max transaction date).
    """
    if config is None:
        config = RFMConfig()

    df = transactions.copy()
    df[config.date_col] = pd.to_datetime(df[config.date_col])

    if reference_date is None:
        reference_date = df[config.date_col].max() + pd.Timedelta(days=1)

    # Aggregate at customer level.
    agg = df.groupby(config.customer_id_col).agg(
        last_purchase=(config.date_col, "max"),
        frequency=(config.invoice_id_col, "nunique"),
        monetary=(config.monetary_col, "sum"),
    )

    agg["recency"] = (reference_date - agg["last_purchase"]).dt.days.astype(int)

    rfm = agg[["recency", "frequency", "monetary"]].copy()

    # Rank into quintiles (1=worst, 5=best for F and M; reversed for R).
    rfm["R_score"] = pd.qcut(rfm["recency"], 5, labels=[5, 4, 3, 2, 1]).astype(int)
    rfm["F_score"] = pd.qcut(rfm["frequency"].rank(method="first"), 5, labels=[1, 2, 3, 4, 5]).astype(int)
    rfm["M_score"] = pd.qcut(rfm["monetary"].rank(method="first"), 5, labels=[1, 2, 3, 4, 5]).astype(int)

    rfm["RFM_score"] = rfm[["R_score", "F_score", "M_score"]].sum(axis=1)

    # Segment rules inspired by common RFM playbooks.
    def assign_segment(row):
        r, f, m = row["R_score"], row["F_score"], row["M_score"]
        if r >= 4 and f >= 4 and m >= 4:
            return "Champions"
        if r >= 3 and f >= 3 and m >= 3:
            return "Loyal Customers"
        if r >= 4 and f >= 2:
            return "Potential Loyalists"
        if r <= 2 and f >= 3:
            return "At-Risk"
        if r <= 2 and f <= 2:
            return "Hibernating"
        if r >= 4 and f == 1:
            return "New Customers"
        return "Others"

    rfm["segment"] = rfm.apply(assign_segment, axis=1)

    return rfm


def kmeans_on_rfm(
    rfm: pd.DataFrame,
    n_clusters: int = 4,
    random_state: int = 42,
) -> Tuple[pd.DataFrame, Dict[int, Dict[str, float]]]:
    """Optionally cluster RFM scores using KMeans.

    Returns the RFM dataframe with an added `cluster` column and a
    dictionary containing cluster centroids for interpretability.
    """
    features = rfm[["recency", "frequency", "monetary"]].copy()

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(features)

    km = KMeans(n_clusters=n_clusters, random_state=random_state, n_init="auto")
    rfm["cluster"] = km.fit_predict(X_scaled)

    centroids_scaled = km.cluster_centers_
    centroids = scaler.inverse_transform(centroids_scaled)

    centroid_summary: Dict[int, Dict[str, float]] = {}
    for cid, vals in enumerate(centroids):
        centroid_summary[cid] = {
            "recency": float(vals[0]),
            "frequency": float(vals[1]),
            "monetary": float(vals[2]),
        }

    return rfm, centroid_summary
