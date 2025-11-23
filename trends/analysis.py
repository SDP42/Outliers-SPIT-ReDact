"""
Trend Analysis Module
Generates dummy data and trains ML model to identify trending products
based on online engagement metrics (clicks, interactions) across different sectors.
"""
import json
import os
import random
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
import joblib


# Product sectors and sample products
SECTORS = {
    "clothes": [
        "Cotton T-Shirt", "Denim Jeans", "Winter Jacket", "Running Shoes",
        "Summer Dress", "Leather Boots", "Hoodie", "Formal Shirt",
        "Athletic Shorts", "Wool Sweater", "Casual Pants", "Sneakers"
    ],
    "electronics": [
        "Smartphone", "Laptop", "Wireless Earbuds", "Smart Watch",
        "Tablet", "Gaming Console", "Bluetooth Speaker", "Camera",
        "Monitor", "Keyboard", "Mouse", "Charger"
    ],
    "appliances": [
        "Refrigerator", "Washing Machine", "Microwave", "Air Conditioner",
        "Dishwasher", "Vacuum Cleaner", "Coffee Maker", "Blender",
        "Toaster", "Iron", "Fan", "Water Heater"
    ],
    "furniture": [
        "Sofa", "Dining Table", "Office Chair", "Bed Frame",
        "Bookshelf", "Coffee Table", "Wardrobe", "Desk",
        "Dining Chairs", "TV Stand", "Shoe Rack", "Study Table"
    ],
    "beauty": [
        "Face Cream", "Shampoo", "Lipstick", "Perfume",
        "Sunscreen", "Moisturizer", "Hair Serum", "Foundation",
        "Mascara", "Face Mask", "Body Lotion", "Nail Polish"
    ],
    "sports": [
        "Yoga Mat", "Dumbbells", "Bicycle", "Tennis Racket",
        "Basketball", "Football", "Running Shoes", "Gym Bag",
        "Resistance Bands", "Jump Rope", "Water Bottle", "Fitness Tracker"
    ]
}


def generate_dummy_trend_data(
    days: int = 90,
    start_date: Optional[str] = None
) -> pd.DataFrame:
    """
    Generate dummy trend data for products across sectors.
    
    Args:
        days: Number of days of data to generate
        start_date: Start date in YYYY-MM-DD format (defaults to 90 days ago)
    
    Returns:
        DataFrame with columns: date, sector, product, clicks, interactions, engagement_score
    """
    if start_date is None:
        start_date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
    
    start = pd.to_datetime(start_date)
    dates = [start + timedelta(days=i) for i in range(days)]
    
    records = []
    
    for date in dates:
        # Add some seasonality and trends
        day_of_week = date.weekday()
        month = date.month
        
        for sector, products in SECTORS.items():
            for product in products:
                # Base engagement varies by sector
                base_clicks = {
                    "electronics": 5000,
                    "clothes": 4000,
                    "appliances": 2000,
                    "furniture": 1500,
                    "beauty": 3500,
                    "sports": 3000,
                }.get(sector, 2000)
                
                # Weekend boost
                weekend_boost = 1.3 if day_of_week >= 5 else 1.0
                
                # Seasonal trends
                seasonal_boost = 1.0
                if sector == "clothes":
                    if month in [11, 12, 1, 2]:  # Winter
                        seasonal_boost = 1.4
                    elif month in [6, 7, 8]:  # Summer
                        seasonal_boost = 1.3
                elif sector == "electronics":
                    if month in [11, 12]:  # Holiday shopping
                        seasonal_boost = 1.5
                elif sector == "appliances":
                    if month in [5, 6, 7]:  # Summer (AC, fans)
                        seasonal_boost = 1.3
                
                # Random trending products (some products get viral spikes)
                trend_factor = 1.0
                if random.random() < 0.1:  # 10% chance of trending
                    trend_factor = random.uniform(1.5, 3.0)
                
                # Generate clicks and interactions
                clicks = int(base_clicks * weekend_boost * seasonal_boost * trend_factor * random.uniform(0.7, 1.3))
                interactions = int(clicks * random.uniform(0.15, 0.35))  # 15-35% interaction rate
                
                # Engagement score (weighted combination)
                engagement_score = (clicks * 0.4) + (interactions * 0.6)
                
                records.append({
                    "date": date.strftime("%Y-%m-%d"),
                    "sector": sector,
                    "product": product,
                    "clicks": clicks,
                    "interactions": interactions,
                    "engagement_score": engagement_score
                })
    
    return pd.DataFrame(records)


def train_trend_model(df: pd.DataFrame) -> Tuple[RandomForestRegressor, Dict]:
    """
    Train a Random Forest model to predict engagement scores.
    
    Args:
        df: DataFrame with trend data
    
    Returns:
        Tuple of (trained_model, metadata)
    """
    # Feature engineering
    df = df.copy()
    df["date"] = pd.to_datetime(df["date"])
    df["day_of_week"] = df["date"].dt.dayofweek
    df["month"] = df["date"].dt.month
    df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)
    
    # Encode categorical features
    sector_encoder = LabelEncoder()
    product_encoder = LabelEncoder()
    
    df["sector_encoded"] = sector_encoder.fit_transform(df["sector"])
    df["product_encoded"] = product_encoder.fit_transform(df["product"])
    
    # Features
    feature_cols = ["sector_encoded", "product_encoded", "day_of_week", "month", "is_weekend"]
    X = df[feature_cols].values
    y = df["engagement_score"].values
    
    # Train model
    model = RandomForestRegressor(n_estimators=100, random_state=42, max_depth=10)
    model.fit(X, y)
    
    metadata = {
        "sector_encoder": {i: label for i, label in enumerate(sector_encoder.classes_)},
        "product_encoder": {i: label for i, label in enumerate(product_encoder.classes_)},
        "feature_importance": dict(zip(feature_cols, model.feature_importances_.tolist())),
    }
    
    return model, metadata


def get_trending_products(
    df: pd.DataFrame,
    sector: Optional[str] = None,
    top_n: int = 10
) -> List[Dict]:
    """
    Identify trending products based on recent engagement.
    
    Args:
        df: DataFrame with trend data
        sector: Filter by sector (optional)
        top_n: Number of top products to return
    
    Returns:
        List of trending products with engagement metrics
    """
    df = df.copy()
    
    # Filter by sector if provided
    if sector:
        df = df[df["sector"] == sector.lower()]
    
    # Get recent data (last 7 days)
    df["date"] = pd.to_datetime(df["date"])
    recent_date = df["date"].max()
    recent_df = df[df["date"] >= (recent_date - timedelta(days=7))]
    
    # Aggregate by product
    product_stats = recent_df.groupby(["sector", "product"]).agg({
        "clicks": "sum",
        "interactions": "sum",
        "engagement_score": ["sum", "mean"]
    }).reset_index()
    
    product_stats.columns = ["sector", "product", "total_clicks", "total_interactions", "total_engagement", "avg_engagement"]
    
    # Calculate trend score (recent engagement vs historical average)
    historical_avg = df.groupby(["sector", "product"])["engagement_score"].mean().reset_index()
    historical_avg.columns = ["sector", "product", "historical_avg"]
    
    product_stats = product_stats.merge(historical_avg, on=["sector", "product"])
    product_stats["trend_score"] = product_stats["avg_engagement"] / product_stats["historical_avg"]
    
    # Sort by trend score
    product_stats = product_stats.sort_values("trend_score", ascending=False)
    
    # Format results
    results = []
    for _, row in product_stats.head(top_n).iterrows():
        results.append({
            "sector": row["sector"],
            "product": row["product"],
            "total_clicks": int(row["total_clicks"]),
            "total_interactions": int(row["total_interactions"]),
            "avg_engagement": float(row["avg_engagement"]),
            "trend_score": float(row["trend_score"]),
            "trend_status": "trending" if row["trend_score"] > 1.2 else "stable"
        })
    
    return results


def save_model(model: RandomForestRegressor, metadata: Dict, path: str) -> None:
    """Save trained model and metadata."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    joblib.dump({"model": model, "metadata": metadata}, path)


def load_model(path: str) -> Tuple[RandomForestRegressor, Dict]:
    """Load trained model and metadata."""
    data = joblib.load(path)
    return data["model"], data["metadata"]


# Initialize dummy data and model
def initialize_trend_data():
    """Initialize trend data and model if they don't exist."""
    data_path = Path("outputs/trend_data.csv")
    model_path = Path("model/trend_model.pkl")
    
    if not data_path.exists():
        print("Generating dummy trend data...")
        df = generate_dummy_trend_data(days=90)
        df.to_csv(data_path, index=False)
        print(f"Trend data saved to {data_path}")
    
    if not model_path.exists():
        print("Training trend analysis model...")
        df = pd.read_csv(data_path)
        model, metadata = train_trend_model(df)
        save_model(model, metadata, str(model_path))
        print(f"Trend model saved to {model_path}")
    
    return data_path, model_path

