"""
Heatmap Analysis Module
Analyzes sales data by location to create heatmaps for:
- Hot-selling locations
- Low performing regions
- Customer concentration
"""
import json
from pathlib import Path
from typing import Dict, List, Tuple

import pandas as pd
import numpy as np


# Country to coordinates mapping (approximate center points)
COUNTRY_COORDINATES = {
    "United Kingdom": {"lat": 55.3781, "lon": -3.4360},
    "France": {"lat": 46.2276, "lon": 2.2137},
    "Germany": {"lat": 51.1657, "lon": 10.4515},
    "EIRE": {"lat": 53.4129, "lon": -8.2439},  # Ireland
    "Spain": {"lat": 40.4637, "lon": -3.7492},
    "Netherlands": {"lat": 52.1326, "lon": 5.2913},
    "Belgium": {"lat": 50.5039, "lon": 4.4699},
    "Switzerland": {"lat": 46.8182, "lon": 8.2275},
    "Portugal": {"lat": 39.3999, "lon": -8.2245},
    "Australia": {"lat": -25.2744, "lon": 133.7751},
    "Norway": {"lat": 60.4720, "lon": 8.4689},
    "Poland": {"lat": 51.9194, "lon": 19.1451},
    "Italy": {"lat": 41.8719, "lon": 12.5674},
    "Japan": {"lat": 36.2048, "lon": 138.2529},
    "Sweden": {"lat": 60.1282, "lon": 18.6435},
    "Finland": {"lat": 61.9241, "lon": 25.7482},
    "Denmark": {"lat": 56.2639, "lon": 9.5018},
    "Austria": {"lat": 47.5162, "lon": 14.5501},
    "Cyprus": {"lat": 35.1264, "lon": 33.4299},
    "Iceland": {"lat": 64.9631, "lon": -19.0208},
    "Greece": {"lat": 39.0742, "lon": 21.8243},
    "Singapore": {"lat": 1.3521, "lon": 103.8198},
    "Malta": {"lat": 35.9375, "lon": 14.3754},
    "Canada": {"lat": 56.1304, "lon": -106.3468},
    "USA": {"lat": 37.0902, "lon": -95.7129},
    "United States": {"lat": 37.0902, "lon": -95.7129},
    "Brazil": {"lat": -14.2350, "lon": -51.9253},
    "Lithuania": {"lat": 55.1694, "lon": 23.8813},
    "Czech Republic": {"lat": 49.8175, "lon": 15.4730},
    "Unspecified": {"lat": 0, "lon": 0},
}


def load_sales_data(filepath: str) -> pd.DataFrame:
    """Load and clean sales data from CSV."""
    df = pd.read_csv(filepath, low_memory=False)
    
    # Clean data
    df = df.dropna(subset=["Country", "Quantity", "Price"])
    df = df[df["Quantity"] > 0]
    df = df[df["Price"] > 0]
    
    # Calculate total amount
    df["TotalAmount"] = df["Quantity"] * df["Price"]
    
    # Parse dates
    df["InvoiceDate"] = pd.to_datetime(df["InvoiceDate"], errors="coerce")
    df = df.dropna(subset=["InvoiceDate"])
    
    return df


def analyze_location_sales(df: pd.DataFrame) -> List[Dict]:
    """
    Analyze sales by location and return heatmap data.
    
    Returns list of locations with:
    - Coordinates
    - Sales metrics
    - Customer counts
    - Performance category
    """
    # Group by country
    country_stats = df.groupby("Country").agg({
        "TotalAmount": ["sum", "mean", "count"],
        "Customer ID": "nunique",
        "Invoice": "nunique",
    }).reset_index()
    
    country_stats.columns = ["Country", "TotalRevenue", "AvgOrderValue", "TransactionCount", "UniqueCustomers", "InvoiceCount"]
    
    # Calculate percentiles for categorization
    revenue_p75 = country_stats["TotalRevenue"].quantile(0.75)
    revenue_p25 = country_stats["TotalRevenue"].quantile(0.25)
    customer_p75 = country_stats["UniqueCustomers"].quantile(0.75)
    customer_p25 = country_stats["UniqueCustomers"].quantile(0.25)
    
    results = []
    for _, row in country_stats.iterrows():
        country = str(row["Country"]).strip()
        # Skip if coordinates not found (don't add Unspecified)
        if country not in COUNTRY_COORDINATES:
            continue
            
        coords = COUNTRY_COORDINATES[country]
        
        # Skip if coordinates are invalid (0,0)
        if coords["lat"] == 0 and coords["lon"] == 0:
            continue
        
        # Determine performance category
        if row["TotalRevenue"] >= revenue_p75 and row["UniqueCustomers"] >= customer_p75:
            category = "hot"
            intensity = min(1.0, (row["TotalRevenue"] / revenue_p75) / 2)
        elif row["TotalRevenue"] <= revenue_p25 and row["UniqueCustomers"] <= customer_p25:
            category = "low"
            intensity = max(0.1, (row["TotalRevenue"] / revenue_p25) * 0.5)
        else:
            category = "medium"
            intensity = 0.5
        
        results.append({
            "country": country,
            "lat": coords["lat"],
            "lon": coords["lon"],
            "total_revenue": float(row["TotalRevenue"]),
            "avg_order_value": float(row["AvgOrderValue"]),
            "transaction_count": int(row["TransactionCount"]),
            "unique_customers": int(row["UniqueCustomers"]),
            "invoice_count": int(row["InvoiceCount"]),
            "category": category,
            "intensity": float(intensity),
        })
    
    # Sort by revenue descending to show top countries
    results.sort(key=lambda x: x["total_revenue"], reverse=True)
    return results


def analyze_customer_concentration(df: pd.DataFrame) -> List[Dict]:
    """Analyze customer concentration by location."""
    customer_location = df.groupby(["Country", "Customer ID"]).agg({
        "TotalAmount": "sum",
        "Invoice": "nunique",
    }).reset_index()
    
    country_customers = customer_location.groupby("Country").agg({
        "Customer ID": "count",
        "TotalAmount": "sum",
    }).reset_index()
    country_customers.columns = ["Country", "CustomerCount", "TotalRevenue"]
    
    max_customers = country_customers["CustomerCount"].max()
    
    results = []
    for _, row in country_customers.iterrows():
        country = str(row["Country"]).strip()
        # Skip if coordinates not found
        if country not in COUNTRY_COORDINATES:
            continue
            
        coords = COUNTRY_COORDINATES[country]
        
        # Skip if coordinates are invalid
        if coords["lat"] == 0 and coords["lon"] == 0:
            continue
        
        concentration = row["CustomerCount"] / max_customers if max_customers > 0 else 0
        
        results.append({
            "country": country,
            "lat": coords["lat"],
            "lon": coords["lon"],
            "customer_count": int(row["CustomerCount"]),
            "total_revenue": float(row["TotalRevenue"]),
            "concentration": float(concentration),
        })
    
    # Sort by customer count descending
    results.sort(key=lambda x: x["customer_count"], reverse=True)
    return results


def get_heatmap_data(filepath: str) -> Dict:
    """Get all heatmap data for the frontend."""
    df = load_sales_data(filepath)
    
    sales_heatmap = analyze_location_sales(df)
    customer_heatmap = analyze_customer_concentration(df)
    
    return {
        "sales_heatmap": sales_heatmap,
        "customer_heatmap": customer_heatmap,
        "summary": {
            "total_countries": len(sales_heatmap),
            "total_revenue": sum(loc["total_revenue"] for loc in sales_heatmap),
            "total_customers": sum(loc["unique_customers"] for loc in sales_heatmap),
        }
    }

