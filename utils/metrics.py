from typing import Dict

import numpy as np


def rmse(y_true, y_pred) -> float:
    """Root Mean Squared Error."""
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    return float(np.sqrt(np.mean((y_true - y_pred) ** 2)))


def mae(y_true, y_pred) -> float:
    """Mean Absolute Error."""
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    return float(np.mean(np.abs(y_true - y_pred)))


def smape(y_true, y_pred, epsilon: float = 1e-8) -> float:
    """Symmetric Mean Absolute Percentage Error.

    SMAPE is robust for intermittent demand and avoids division by zero by
    adding a small epsilon to the denominator.
    """
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)

    denominator = np.maximum(
        (np.abs(y_true) + np.abs(y_pred) + epsilon) / 2.0,
        epsilon,
    )
    diff = np.abs(y_true - y_pred) / denominator
    return float(100.0 * np.mean(diff))


def evaluate_forecast(y_true, y_pred) -> Dict[str, float]:
    """Compute RMSE, MAE and SMAPE for a forecast."""
    return {
        "rmse": rmse(y_true, y_pred),
        "mae": mae(y_true, y_pred),
        "smape": smape(y_true, y_pred),
    }
