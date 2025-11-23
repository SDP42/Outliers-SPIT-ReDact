"""
Competitive AI Index Module
Analyzes external market signals to generate a competitive index score (0-100)
Uses Google Trends, stock movements, and news sentiment
"""
import os
import time
from typing import Dict, List, Optional, Any
import requests
from datetime import datetime, timedelta

try:
    from pytrends.request import TrendReq
    PYTrends_AVAILABLE = True
except ImportError:
    PYTrends_AVAILABLE = False

try:
    import yfinance as yf
    YFINANCE_AVAILABLE = True
except ImportError:
    YFINANCE_AVAILABLE = False

try:
    from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
    VADER_AVAILABLE = True
except ImportError:
    VADER_AVAILABLE = False


# Default keywords for analysis
DEFAULT_KEYWORDS = ["retail sales", "ecommerce", "online shopping", "consumer spending"]
DEFAULT_TICKERS = ["AMZN", "WMT", "TGT", "HD"]  # Retail-related stocks


def get_google_trends_score(keywords: List[str], fallback: float = 50.0) -> float:
    """
    Get Google Trends score (0-100) based on keyword popularity.
    
    Parameters
    ----------
    keywords : List[str]
        Keywords to search for trends
    fallback : float
        Default score if API fails
        
    Returns
    -------
    float
        Trends score (0-100)
    """
    if not PYTrends_AVAILABLE:
        return fallback
    
    try:
        import time
        # Fix compatibility issue with urllib3 - don't pass retries/backoff_factor
        pytrends = TrendReq(hl='en-US', tz=360)
        
        # Limit to first 3 keywords to avoid rate limits and improve reliability
        keywords_limited = keywords[:3]
        
        # Get trends for the past 90 days
        pytrends.build_payload(keywords_limited, cat=0, timeframe='today 3-m', geo='', gprop='')
        
        # Small delay to avoid rate limiting
        time.sleep(1)
        
        # Get interest over time
        data = pytrends.interest_over_time()
        
        if data.empty or len(data) == 0:
            print("Google Trends: Empty data returned")
            return fallback
        
        # Calculate average interest (0-100 scale)
        # Handle case where some keywords might not have data
        # Remove 'isPartial' column if present
        data_columns = [col for col in data.columns if col != 'isPartial']
        valid_keywords = [k for k in keywords_limited if k in data_columns]
        if not valid_keywords:
            print("Google Trends: No valid keywords in data")
            return fallback
        
        avg_interest = data[valid_keywords].mean(axis=1).mean()
        
        # Normalize to 0-100 (Google Trends already returns 0-100)
        score = min(max(float(avg_interest), 0), 100)
        print(f"Google Trends score: {score} (from {len(valid_keywords)} keywords)")
        return score
    
    except Exception as e:
        print(f"Google Trends error: {e}")
        # Don't print full traceback for known compatibility issues
        if "method_whitelist" not in str(e):
            import traceback
            traceback.print_exc()
        return fallback


def get_stock_sentiment(tickers: List[str], fallback: float = 50.0) -> float:
    """
    Get stock sentiment score (0-100) based on recent stock movements.
    
    Parameters
    ----------
    tickers : List[str]
        Stock ticker symbols
    fallback : float
        Default score if API fails
        
    Returns
    -------
    float
        Stock sentiment score (0-100)
    """
    if not YFINANCE_AVAILABLE:
        return fallback
    
    try:
        total_change = 0.0
        valid_count = 0
        
        for ticker in tickers:
            try:
                stock = yf.Ticker(ticker)
                hist = stock.history(period="1mo")
                
                if hist.empty:
                    continue
                
                # Calculate percentage change over the month
                if len(hist) > 1:
                    start_price = hist['Close'].iloc[0]
                    end_price = hist['Close'].iloc[-1]
                    pct_change = ((end_price - start_price) / start_price) * 100
                    total_change += pct_change
                    valid_count += 1
            except Exception:
                continue
        
        if valid_count == 0:
            return fallback
        
        avg_change = total_change / valid_count
        
        # Convert to 0-100 scale (negative = low, positive = high)
        # Map -10% to 0, 0% to 50, +10% to 100
        score = 50 + (avg_change * 5)  # Scale factor
        score = min(max(score, 0), 100)
        
        return float(score)
    
    except Exception as e:
        print(f"Stock sentiment error: {e}")
        return fallback


def get_news_sentiment(keywords: List[str], api_key: str, fallback: float = 50.0) -> tuple:
    """
    Get news sentiment score (0-100) using World News API and VADER.
    Returns score and competitor insights.
    
    Parameters
    ----------
    keywords : List[str]
        Keywords to search for in news
    api_key : str
        World News API key
    fallback : float
        Default score if API fails
        
    Returns
    -------
    tuple
        (score: float, insights: List[Dict])
    """
    if not VADER_AVAILABLE or not api_key:
        return fallback, []
    
    try:
        # Search for news articles with competitor-focused keywords
        competitor_keywords = keywords + ["retail competition", "market share", "competitor", "rival"]
        query = " OR ".join(competitor_keywords[:5])  # Limit to 5 keywords
        url = "https://api.worldnewsapi.com/search-news"
        
        params = {
            "api-key": api_key,
            "text": query,
            "number": 30,  # Get 30 articles for better insights
            "sort": "publish-time",
            "sort-direction": "DESC",
            "language": "en"
        }
        
        response = requests.get(url, params=params, timeout=15)
        
        if response.status_code != 200:
            print(f"World News API error: {response.status_code}")
            print(f"Response: {response.text[:200]}")
            return fallback, []
        
        try:
            data = response.json()
        except Exception as json_error:
            print(f"World News API JSON parse error: {json_error}")
            print(f"Response text: {response.text[:200]}")
            return fallback, []
        
        articles = data.get("news", [])
        
        if not articles:
            return fallback, []
        
        # Analyze sentiment using VADER
        analyzer = SentimentIntensityAnalyzer()
        sentiments = []
        insights = []
        
        for article in articles[:20]:  # Process top 20 articles
            text = article.get("text", "") or article.get("title", "")
            title = article.get("title", "")
            url_link = article.get("url", "")
            publish_date = article.get("publish_date", "")
            
            if text:
                scores = analyzer.polarity_scores(text)
                compound = scores['compound']
                sentiments.append(compound)
                
                # Extract competitor insights
                if compound < -0.1 or compound > 0.1:  # Significant sentiment
                    insights.append({
                        "title": title[:100] if title else "No title",
                        "sentiment": "positive" if compound > 0.1 else "negative",
                        "score": round((compound + 1) * 50, 1),
                        "url": url_link,
                        "date": publish_date,
                        "relevance": "high" if abs(compound) > 0.3 else "medium"
                    })
        
        if not sentiments:
            return fallback, []
        
        # Average sentiment
        avg_sentiment = sum(sentiments) / len(sentiments)
        
        # Convert from -1 to 1 scale to 0-100 scale
        score = (avg_sentiment + 1) * 50
        score = min(max(score, 0), 100)
        
        # Sort insights by relevance
        insights.sort(key=lambda x: abs(x["score"] - 50), reverse=True)
        
        return float(score), insights[:10]  # Return top 10 insights
    
    except Exception as e:
        print(f"News sentiment error: {e}")
        return fallback, []


def compute_competitive_index(
    keywords: Optional[List[str]] = None,
    tickers: Optional[List[str]] = None,
    news_api_key: Optional[str] = None,
    weights: Optional[Dict[str, float]] = None
) -> Dict[str, Any]:
    """
    Compute Competitive AI Index (0-100) from multiple signals.
    Returns detailed competitor insights for admin decision-making.
    Resilient to API failures - uses available data sources.
    
    Parameters
    ----------
    keywords : List[str], optional
        Keywords for trends and news analysis
    tickers : List[str], optional
        Stock ticker symbols
    news_api_key : str, optional
        World News API key
    weights : Dict[str, float], optional
        Weights for each component (trends, stock, news)
        
    Returns
    -------
    Dict[str, Any]
        Competitive index with score, components, and competitor insights
    """
    if keywords is None:
        keywords = DEFAULT_KEYWORDS
    if tickers is None:
        tickers = DEFAULT_TICKERS
    if news_api_key is None:
        news_api_key = os.getenv("WORLD_NEWS_API_KEY", "ee8165bfb2de48d2a044c52e3edbe986")
    
    # Get component scores with insights
    trends_score = get_google_trends_score(keywords)
    stock_score = get_stock_sentiment(tickers)
    news_score, competitor_insights = get_news_sentiment(keywords, news_api_key)
    
    # Track which APIs worked
    api_status = {
        "trends": trends_score != 50.0,
        "stock": stock_score != 50.0,
        "news": news_score != 50.0
    }
    
    # Adjust weights dynamically based on available data
    available_sources = sum([api_status["trends"], api_status["stock"], api_status["news"]])
    
    if available_sources == 0:
        # All failed, use default weights
        if weights is None:
            weights = {"trends": 0.4, "stock": 0.35, "news": 0.25}
    elif available_sources == 1:
        # Only one source available, weight it 100%
        if api_status["trends"]:
            weights = {"trends": 1.0, "stock": 0.0, "news": 0.0}
        elif api_status["stock"]:
            weights = {"trends": 0.0, "stock": 1.0, "news": 0.0}
        else:
            weights = {"trends": 0.0, "stock": 0.0, "news": 1.0}
    elif available_sources == 2:
        # Two sources available, split evenly
        if api_status["trends"] and api_status["stock"]:
            weights = {"trends": 0.5, "stock": 0.5, "news": 0.0}
        elif api_status["trends"] and api_status["news"]:
            weights = {"trends": 0.5, "stock": 0.0, "news": 0.5}
        else:
            weights = {"trends": 0.0, "stock": 0.5, "news": 0.5}
    else:
        # All three available, use default or provided weights
        if weights is None:
            weights = {"trends": 0.4, "stock": 0.35, "news": 0.25}
    
    # Get stock details for competitor analysis
    stock_details = []
    if YFINANCE_AVAILABLE:
        for ticker in tickers:
            try:
                stock = yf.Ticker(ticker)
                info = stock.info
                hist = stock.history(period="1mo")
                if not hist.empty:
                    current_price = hist['Close'].iloc[-1]
                    price_change = ((hist['Close'].iloc[-1] - hist['Close'].iloc[0]) / hist['Close'].iloc[0]) * 100
                    stock_details.append({
                        "ticker": ticker,
                        "name": info.get("longName", ticker),
                        "current_price": round(current_price, 2),
                        "price_change_pct": round(price_change, 2),
                        "market_cap": info.get("marketCap", 0),
                        "sector": info.get("sector", "Unknown")
                    })
            except Exception as e:
                print(f"Error fetching stock {ticker}: {e}")
                continue
    
    # Weighted average using only available sources
    total_score = (
        trends_score * weights["trends"] +
        stock_score * weights["stock"] +
        news_score * weights["news"]
    )
    
    # Ensure score is between 0-100
    total_score = min(max(total_score, 0), 100)
    
    # Generate competitive insights summary
    insights_summary = []
    if competitor_insights:
        positive_count = sum(1 for i in competitor_insights if i["sentiment"] == "positive")
        negative_count = len(competitor_insights) - positive_count
        insights_summary.append(f"Found {len(competitor_insights)} relevant market signals: {positive_count} positive, {negative_count} negative")
    else:
        # If news API failed, use trends and stock data for insights
        if api_status["trends"] or api_status["stock"]:
            insights_summary.append(f"Using {available_sources} data source(s): {'Google Trends' if api_status['trends'] else ''} {'Stock Data' if api_status['stock'] else ''}")
    
    return {
        "score": round(total_score, 2),
        "components": {
            "trends": round(trends_score, 2),
            "stock": round(stock_score, 2),
            "news": round(news_score, 2)
        },
        "weights": weights,
        "timestamp": datetime.now().isoformat(),
        "keywords": keywords,
        "tickers": tickers,
        "competitor_insights": competitor_insights,
        "stock_details": stock_details,
        "insights_summary": insights_summary,
        "api_status": api_status,
        "data_sources_used": available_sources
    }


def calculate_index_impact(index_score: float) -> float:
    """
    Calculate forecast adjustment impact based on index score.
    
    Parameters
    ----------
    index_score : float
        Competitive index score (0-100)
        
    Returns
    -------
    float
        Impact percentage (-20% to +20%)
    """
    # Map 0-100 score to -20% to +20% impact
    # Score 50 = 0% impact (neutral)
    # Score 0 = -20% impact (very negative)
    # Score 100 = +20% impact (very positive)
    
    normalized = (index_score - 50) / 50  # -1 to 1
    impact = normalized * 0.20  # -20% to +20%
    
    return round(impact * 100, 2)  # Return as percentage

