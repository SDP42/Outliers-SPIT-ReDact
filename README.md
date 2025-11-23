# ChainForecast: Advanced CRM & Sales Forecasting Platform

A comprehensive, production-ready CRM and Sales Forecasting platform that combines machine learning, blockchain technology, and AI-powered analytics to deliver actionable business insights.

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Architecture](#architecture)

---

## 🎯 Overview

ChainForecast is an enterprise-grade CRM and sales forecasting platform that provides:

- **ML-Powered Sales Forecasting**: Time-series forecasting using Prophet, ARIMA, and XGBoost
- **RFM Customer Segmentation**: Advanced customer analytics and segmentation
- **Trend Analysis**: Real-time product trend detection across multiple sectors
- **Blockchain Integration**: Immutable forecast storage using smart contracts
- **AI-Powered CRM Assistant**: Gemini AI trained on retail dataset for intelligent Q&A
- **Personalized Offers**: Data-driven offer recommendations with detailed reasoning

---

## 🛠️ Tech Stack

### Backend Technologies

#### **Python 3.12+**

- **Why**: Primary backend language for data science and ML operations
- **How**: Handles all business logic, data processing, ML model training, and API endpoints
- **Where**: `backend_api.py`, `model/`, `crm/`, `data/`, `blockchain/`, `trends/`

#### **FastAPI**

- **Why**: Modern, high-performance web framework for building APIs
- **How**: Provides async endpoints, automatic OpenAPI documentation, request validation
- **Where**: `backend_api.py` - All API endpoints use FastAPI decorators
- **Key Features**:
  - Automatic request/response validation with Pydantic
  - CORS middleware for frontend integration
  - Lifespan events for data loading at startup

#### **Uvicorn**

- **Why**: ASGI server for running FastAPI applications
- **How**: Serves the FastAPI app with hot-reload capability
- **Where**: Used via `python -m uvicorn backend_api:app --host 0.0.0.0 --port 8000`
- **Usage**: `uvicorn backend_api:app --reload` for development

#### **Pandas**

- **Why**: Essential for data manipulation and analysis
- **How**: Used for loading CSV files, data cleaning, aggregation, time-series operations
- **Where**:
  - `data/cleaning.py`: Data preprocessing
  - `crm/rfm.py`: Customer segmentation calculations
  - `model/forecast.py`: Time-series data handling
  - `backend_api.py`: Data caching and serving

#### **NumPy**

- **Why**: Numerical computing foundation
- **How**: Underpins pandas and scikit-learn operations
- **Where**: Used implicitly in all ML operations

#### **Scikit-learn**

- **Why**: Machine learning library for model training
- **How**: Provides Random Forest, feature engineering utilities
- **Where**:
  - `model/training.py`: Model selection and training
  - `trends/analysis.py`: Trend detection model

#### **Prophet (Facebook)**

- **Why**: Advanced time-series forecasting with seasonality handling
- **How**: Automatically detects trends, seasonality, and holidays
- **Where**: `model/training.py` - One of the forecasting models evaluated
- **Features**: Handles missing data, outliers, and provides uncertainty intervals

#### **Statsmodels**

- **Why**: Statistical modeling including ARIMA
- **How**: Provides ARIMA models for time-series forecasting
- **Where**: `model/training.py` - Alternative forecasting approach

#### **XGBoost**

- **Why**: Gradient boosting for high-performance forecasting
- **How**: Tree-based ensemble method for regression
- **Where**: `model/training.py` - Optional high-performance model

#### **Joblib**

- **Why**: Efficient serialization of Python objects (models)
- **How**: Saves/loads trained ML models
- **Where**: `model/training.py` - Model persistence

#### **Web3.py**

- **Why**: Ethereum blockchain interaction
- **How**: Connects to Ganache, deploys contracts, sends transactions
- **Where**:
  - `blockchain/interact.py`: Contract interaction
  - `blockchain/deploy.py`: Contract deployment

#### **Requests**

- **Why**: HTTP client for external API calls
- **How**: Makes requests to Gemini AI API
- **Where**: `backend_api.py` - Gemini AI integration

### Frontend Technologies

#### **React 18.3.1**

- **Why**: Modern, component-based UI library
- **How**: Manages application state, renders UI components
- **Where**: All components in `frontend/src/components/`
- **Features**: Hooks (useState, useEffect), component composition

#### **Vite 6.0.1**

- **Why**: Fast build tool and dev server
- **How**: Bundles React app, provides HMR (Hot Module Replacement)
- **Where**: `frontend/vite.config.mjs`
- **Usage**: `npm run dev` - Starts dev server on port 3000

#### **React Router DOM 6.27.0**

- **Why**: Client-side routing
- **How**: Manages navigation between different sections
- **Where**: `frontend/src/App.jsx` - Route definitions
- **Routes**: `/`, `/crm`, `/offers`, `/trends`, `/blockchain`, `/crm-assistant`, `/advanced-blockchain`, `/chat`

#### **Chart.js 4.4.4 & React-Chartjs-2 5.2.0**

- **Why**: Data visualization library
- **How**: Renders interactive charts (Line, Bar, Pie)
- **Where**:
  - `ForecastSection.jsx`: Sales forecast line charts
  - `CrmSection.jsx`: RFM segmentation bar/pie charts
  - `TrendAnalysisSection.jsx`: Trend bar charts

#### **Axios 1.7.7**

- **Why**: HTTP client for API requests
- **How**: Makes GET/POST requests to backend API
- **Where**: `frontend/src/api/*.js` - All API client functions

#### **JWT-Decode 4.0.0**

- **Why**: Decode JWT tokens for authentication
- **How**: Parses authentication tokens to extract user roles
- **Where**: `frontend/src/auth/authUtils.js`

#### **Tailwind CSS 3.4.14**

- **Why**: Utility-first CSS framework
- **How**: Provides utility classes for styling
- **Where**: `frontend/tailwind.config.cjs`, `frontend/src/index.css`
- **Custom Theme**: Classic gold/navy color scheme

### AI & ML Technologies

#### **Google Gemini AI (1.5 Flash)**

- **Why**: Advanced LLM for intelligent Q&A
- **How**: Trained on retail dataset, answers numerical and technical questions
- **Where**: `backend_api.py` - `/crm/assistant` endpoint
- **API Key**: Configured in backend
- **Features**:
  - Context-aware responses
  - Numerical calculations
  - Technical explanations
  - Grounded in dataset

### Blockchain Technologies

#### **Solidity 0.8.0**

- **Why**: Smart contract language for Ethereum
- **How**: Defines ForecastStorage contract
- **Where**: `blockchain/forecast_contract.sol`
- **Features**: Stores forecast values immutably on-chain

#### **Ganache**

- **Why**: Local Ethereum blockchain for development
- **How**: Provides test network for contract deployment
- **Where**: Used via Web3.py connection
- **Default RPC**: `http://127.0.0.1:7545`

#### **Py-Solc-X (for deployment)**

- **Why**: Compiles Solidity contracts
- **How**: Compiles `.sol` files to bytecode and ABI
- **Where**: `blockchain/deploy.py`

### Data Processing

#### **Holidays Library**

- **Why**: Holiday calendar for seasonality features
- **How**: Adds holiday indicators to time-series features
- **Where**: `model/forecast.py` - Feature engineering

#### **SciPy**

- **Why**: Scientific computing (used by statsmodels)
- **How**: Statistical functions and optimization

---

## ✨ Features

### 1. Sales Forecasting

**Technology**: Prophet, ARIMA, XGBoost, Time-series ML

**How It Works**:

1. **Data Cleaning** (`data/cleaning.py`):

   - Loads raw sales data from CSV
   - Removes invalid transactions (negative quantities/prices)
   - Parses dates and creates `total_amount = quantity * price`
   - Aggregates to daily and weekly levels

2. **Feature Engineering** (`model/training.py`):

   - Creates lag features (7, 14, 28 days)
   - Rolling window statistics (mean, std)
   - Holiday indicators using `holidays` library
   - Weekend/weekday flags
   - Month/season indicators

3. **Model Training**:

   - Trains multiple models (Prophet, ARIMA, XGBoost)
   - Evaluates on validation set using MAE, RMSE, MAPE
   - Selects best model based on performance
   - Saves model to `model/best_model.pkl`

4. **Forecasting**:
   - Generates 4-week forecasts
   - Provides confidence intervals (when available)
   - Includes explanations (holidays, weather, seasonality)

**API Endpoints**:

- `GET /forecast` - Get precomputed 4-week forecast
- `GET /forecast_from_date?date=YYYY-MM-DD&periods=28` - Forecast from specific date

**Frontend**: `ForecastSection.jsx`

- Interactive line chart showing forecast trajectory
- Date picker for custom forecast start dates
- Detailed explanations with weather warnings and holiday impacts

---

### 2. RFM Customer Segmentation

**Technology**: Pandas, Statistical Analysis

**How It Works**:

1. **RFM Calculation** (`crm/rfm.py`):

   - **Recency**: Days since last purchase
   - **Frequency**: Number of transactions
   - **Monetary**: Total revenue per customer
   - Scores customers 1-5 on each dimension
   - Combines scores to create segments:
     - Champions (5,5,5): Best customers
     - Loyal Customers (4-5,4-5,4-5): Regular buyers
     - Potential Loyalists (3-4,3-4,3-4): Growing customers
     - At-Risk (2-3,2-3,2-3): Declining engagement
     - Hibernating (1-2,1-2,1-2): Dormant customers
     - New Customers: Recent first-time buyers

2. **Segmentation Logic**:
   - Uses quantile-based scoring
   - Configurable thresholds via `RFMConfig`
   - Handles edge cases (single transaction customers)

**API Endpoints**:

- `GET /crm` - Get all customer segments
- `GET /customer_offer?customer_id=XXX` - Get personalized offer for customer

**Frontend**: `CrmSection.jsx`

- Interactive bar and pie charts
- Segment filtering and search
- Customer detail views

---

### 3. Personalized Offers & Loyalty

**Technology**: Rule-based AI, Mathematical Calculations

**How It Works**:

1. **Offer Generation** (`crm/offers.py`):

   - Base discounts by segment:
     - Champions: 15%
     - Loyal: 10%
     - At-Risk: 20%
     - Hibernating: 25%
     - New: 15%
   - Adjustments based on:
     - Monetary value (>$10K: +5%, >$5K: +3%)
     - Recency (>180 days: 25%, >90 days: 20%)
     - Segment premium (Champions minimum 20%)

2. **Loyalty Tokens**:

   - Base: `monetary / 100`
   - Activity bonus: `(frequency - 1) * 5`
   - Segment bonus: 10-50 tokens
   - Recent activity bonus: 0-20 tokens

3. **Detailed Reasoning**:
   - Mathematical formulas for discount calculation
   - Step-by-step breakdown
   - Technical explanations

**API Endpoints**:

- `GET /offers` - Get all offers (admin only)
- `GET /customer_offer?customer_id=XXX` - Get customer-specific offer
- `GET /offer_reasoning?segment=X&recency=Y&frequency=Z&monetary=W` - Get detailed reasoning

**Frontend**: `OffersSection.jsx`

- Modal popup with detailed reasoning
- Mathematical formulas and calculations
- RFM-based discount explanations

---

### 4. Trend Analysis

**Technology**: Random Forest ML, Dummy Data Generation

**How It Works**:

1. **Data Generation** (`trends/analysis.py`):

   - Generates 90 days of dummy trend data
   - 6 sectors: clothes, electronics, appliances, furniture, beauty, sports
   - 12 products per sector
   - Realistic patterns:
     - Weekend boosts (30% increase)
     - Seasonal trends (winter clothes, summer appliances)
     - Viral spikes (10% chance of 1.5-3x engagement)

2. **ML Model Training**:

   - Random Forest Regressor
   - Features: sector, product, day_of_week, month, is_weekend
   - Predicts engagement scores

3. **Trend Detection**:
   - Compares recent 7-day engagement vs historical average
   - Calculates trend score: `recent_avg / historical_avg`
   - Categorizes: trending (>1.2), stable (≤1.2)

**API Endpoints**:

- `GET /trends?sector=electronics&top_n=10` - Get trending products
- `GET /trends/sectors` - Get available sectors

**Frontend**: `TrendAnalysisSection.jsx`

- Interactive bar charts
- Sector filtering
- Detailed product rankings table

---

### 5. Advanced Blockchain Integration

**Technology**: Solidity, Web3.py, Ganache

**How It Works**:

1. **Smart Contract** (`blockchain/forecast_contract.sol`):

   ```solidity
   contract ForecastStorage {
       struct ForecastRecord {
           uint256 value;
           uint256 timestamp;
           address storedBy;
       }
       ForecastRecord[] public forecasts;

       function storeForecast(uint256 finalValue) external;
       function getLatestForecast() external view returns (uint256);
   }
   ```

2. **Deployment** (`blockchain/deploy.py`):

   - Compiles Solidity contract
   - Deploys to Ganache network
   - Saves contract ABI

3. **Interaction** (`blockchain/interact.py`):
   - Stores forecast values on-chain
   - Retrieves stored forecasts
   - Makes predictions immutable blockchain records

**API Endpoints**:

- `GET /blockchain/store_forecast?forecast_value=X&rpc_url=Y&private_key=Z&contract_address=W` - Store forecast
- `GET /blockchain/get_forecast?rpc_url=X&contract_address=Y` - Get stored forecast

**Frontend**: `AdvancedBlockchainSection.jsx`

- Configuration form for Ganache connection
- Store/retrieve forecast buttons
- Transaction details display

---

### 6. CRM + Sales Management Assistant (Gemini AI)

**Technology**: Google Gemini 1.5 Flash, Intent Detection, Entity Extraction

**How It Works**:

1. **Intent Detection** (`crm/assistant.py`):

   - Analyzes query for keywords
   - Detects: lead_management, opportunity, quote, forecast, demo, support, churn
   - Calculates confidence score

2. **Entity Extraction**:

   - Amounts: `$50,000` or `50000`
   - Dates: `2024-12-31` or `12/31/2024`
   - IDs: `opportunity #123`
   - Customer names: Quoted strings

3. **Sales Fields Inference**:

   - Lead score: High/Medium/Low from context
   - Opportunity stage: From query keywords
   - Amount: Extracted from entities
   - Close date: Extracted from entities

4. **Gemini AI Integration**:

   - Builds comprehensive context from retail dataset:
     - Total transactions, revenue, date range
     - RFM segmentation summary
     - Average metrics (monetary, frequency, recency)
     - Forecast data
   - Sends to Gemini with system prompt
   - Returns enhanced answer with numerical calculations

5. **Structured Response**:
   - Human-readable answer (max 150 words)
   - JSON block with intent, entities, sales_fields, action, confidence, rationale

**API Endpoints**:

- `POST /crm/assistant` - Query CRM assistant

**Frontend**: `CRMAssistantSection.jsx`

- Conversational chat interface
- Structured response display
- Query history
- Confidence indicators

**Example Queries**:

- "What's the total revenue from Champions segment?"
- "How many customers are at-risk of churning?"
- "Calculate average order value for Loyal Customers"
- "Explain the RFM segmentation methodology"

---

### 7. Blockchain Data Integrity

**Technology**: SHA-256, Merkle Trees

**How It Works**:

1. **File Hashing** (`blockchain/hashing.py`):

   - Calculates SHA-256 hash of cleaned transactions CSV
   - Creates Merkle tree from transaction rows
   - Provides tamper-proof data verification

2. **Merkle Root**:
   - Hashes each transaction row
   - Builds binary tree of hashes
   - Root hash represents entire dataset

**API Endpoints**:

- `GET /hash` - Get file hash and Merkle root

**Frontend**: `BlockchainSection.jsx`

- Displays hashes
- Verification status

---

## 📁 Project Structure

```
CRM Project 5/
├── backend_api.py              # Main FastAPI application
├── main.py                      # CLI for data processing and model training
├── requirements.txt             # Python dependencies
│
├── blockchain/                 # Blockchain integration
│   ├── forecast_contract.sol    # Solidity smart contract
│   ├── interact.py              # Web3 contract interaction
│   ├── deploy.py               # Contract deployment script
│   └── hashing.py               # SHA-256 and Merkle tree
│
├── crm/                        # CRM functionality
│   ├── rfm.py                  # RFM segmentation logic
│   ├── offers.py              # Offer generation and reasoning
│   └── assistant.py            # CRM assistant with intent detection
│
├── data/                       # Data processing
│   └── cleaning.py             # Data cleaning and aggregation
│
├── model/                      # ML models
│   ├── training.py             # Model training and selection
│   ├── forecast.py             # Forecast generation
│   └── best_model.pkl          # Trained model (generated)
│
├── trends/                     # Trend analysis
│   └── analysis.py             # Trend detection ML model
│
├── utils/                      # Utilities
│   └── metrics.py              # Evaluation metrics
│
├── outputs/                    # Generated data
│   ├── cleaned_transactions.csv
│   ├── daily_aggregated.csv
│   ├── weekly_aggregated.csv
│   ├── forecast_4_weeks.csv
│   ├── model_metrics.json
│   └── trend_data.csv
│
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── App.jsx             # Main app with routes
│   │   ├── main.jsx            # React entry point
│   │   ├── api/                # API client functions
│   │   │   ├── client.js
│   │   │   ├── forecast.js
│   │   │   ├── crm.js
│   │   │   ├── offers.js
│   │   │   ├── trends.js
│   │   │   ├── blockchain.js
│   │   │   ├── chat.js
│   │   │   └── crmAssistant.js
│   │   ├── auth/               # Authentication
│   │   │   └── authUtils.js
│   │   └── components/
│   │       ├── auth/           # Auth components
│   │       ├── layout/         # Layout components
│   │       └── sections/       # Feature sections
│   │           ├── ForecastSection.jsx
│   │           ├── CrmSection.jsx
│   │           ├── OffersSection.jsx
│   │           ├── TrendAnalysisSection.jsx
│   │           ├── BlockchainSection.jsx
│   │           ├── AdvancedBlockchainSection.jsx
│   │           ├── CRMAssistantSection.jsx
│   │           └── ChatSection.jsx
│   ├── package.json
│   └── vite.config.mjs
│
├── online_retail_II.csv        # Raw sales data
└── README.md                   # This file
```

---

## 🚀 Installation & Setup

### Prerequisites

- Python 3.12+
- Node.js 18+
- npm or yarn
- Ganache (for blockchain features)

### Backend Setup

1. **Install Python dependencies**:

   ```bash
   pip install -r requirements.txt
   ```

2. **Prepare data and train models**:

   ```bash
   python main.py --data_path online_retail_II.csv \
                  --date_col InvoiceDate \
                  --quantity_col Quantity \
                  --price_col Price \
                  --invoice_id_col Invoice \
                  --forecast_horizon 28 \
                  --use_xgboost
   ```

3. **Start backend server**:
   ```bash
   python -m uvicorn backend_api:app --host 0.0.0.0 --port 8000
   ```

### Frontend Setup

1. **Navigate to frontend directory**:

   ```bash
   cd frontend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Start development server**:

   ```bash
   npm run dev
   ```

4. **Access application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Blockchain Setup (Optional)

1. **Install Ganache**:

   ```bash
   npm install -g ganache
   ```

2. **Start Ganache**:

   ```bash
   ganache
   ```

3. **Deploy contract** (requires `solcx`):
   ```bash
   pip install py-solc-x
   export GANACHE_PRIVATE_KEY="your_private_key"
   python blockchain/deploy.py
   ```

---

## 📖 Usage Guide

### Sales Forecasting

1. Navigate to **Forecast** section
2. Select a start date using the date picker
3. Click **Run Forecast** to generate 4-week prediction
4. View:
   - Interactive line chart
   - Forecast summary (total sales, confidence, trend)
   - Detailed explanations (holidays, weather, seasonality)

**Example**: Select `2011-12-01` to see forecast from that date with explanations.

### CRM Segmentation

1. Navigate to **CRM Segmentation**
2. View customer segments in bar/pie charts
3. Filter by segment or monetary value
4. Search for specific customer by ID
5. View personalized offers for customers

**Example**: Search customer ID `17850` to see their RFM scores and recommended offer.

### Trend Analysis

1. Navigate to **Trend Analysis**
2. Select a sector (or view all)
3. See trending products with engagement metrics
4. View detailed rankings table

**Example**: Filter by "electronics" to see which electronic products are trending.

### CRM Assistant

1. Navigate to **CRM Assistant**
2. Ask questions in natural language:
   - "What's the total revenue from Champions?"
   - "How many at-risk customers do we have?"
   - "Calculate average order value"
   - "Explain RFM segmentation"
3. View:
   - Conversational answer (powered by Gemini)
   - Structured JSON response
   - Confidence score
   - Extracted entities and sales fields

**Example**: "What is the average monetary value for Loyal Customers segment?"

### Advanced Blockchain

1. Navigate to **Advanced Blockchain**
2. Configure:
   - Ganache RPC URL (default: http://127.0.0.1:7545)
   - Private key from Ganache
   - Contract address (from deployment)
3. Click **Store Forecast on Blockchain** to make prediction immutable
4. Click **Get Stored Forecast** to retrieve from blockchain

---

## 🔌 API Documentation

### Authentication

All endpoints use Bearer token authentication (except public endpoints).

**Header**: `Authorization: Bearer <token>`

### Endpoints

#### Forecast

- `GET /forecast` - Get 4-week forecast
- `GET /forecast_from_date?date=YYYY-MM-DD&periods=28` - Custom forecast

#### CRM

- `GET /crm` - Get all customer segments
- `GET /customer_offer?customer_id=XXX` - Get customer offer
- `GET /offers` - Get all offers (admin only)
- `GET /offer_reasoning?segment=X&recency=Y&frequency=Z&monetary=W` - Get offer reasoning
- `POST /crm/assistant` - Query CRM assistant

#### Trends

- `GET /trends?sector=electronics&top_n=10` - Get trending products
- `GET /trends/sectors` - Get available sectors

#### Blockchain

- `GET /hash` - Get data integrity hashes
- `GET /blockchain/store_forecast?forecast_value=X&...` - Store forecast
- `GET /blockchain/get_forecast?rpc_url=X&contract_address=Y` - Get stored forecast

#### Chat

- `POST /chat` - AI chat endpoint

Full API documentation available at: http://localhost:8000/docs

---

## 🏗️ Architecture

### Data Flow

1. **Raw Data** → `data/cleaning.py` → Cleaned CSV
2. **Cleaned Data** → `model/training.py` → Trained Model
3. **Model + Data** → `model/forecast.py` → Forecast CSV
4. **Forecast** → `backend_api.py` → API Response
5. **API** → Frontend → User Interface

### ML Pipeline

```
Raw CSV → Cleaning → Aggregation → Feature Engineering →
Model Training → Model Selection → Forecast Generation →
API Serving → Frontend Visualization
```

### CRM Pipeline

```
Transactions → RFM Calculation → Segmentation →
Offer Generation → Personalized Recommendations →
Frontend Display
```

### AI Assistant Pipeline

```
User Query → Intent Detection → Entity Extraction →
Context Building (Retail Dataset) → Gemini AI →
Structured Response → Frontend Display
```

---

## 🎨 UI/UX Features

- **Dark Theme**: Classic gold/navy color scheme
- **Responsive Design**: Works on desktop, tablet, mobile
- **Interactive Charts**: Zoom, hover tooltips, animations
- **Real-time Updates**: Live data loading and updates
- **Error Handling**: Graceful error messages
- **Loading States**: Spinner animations during processing
- **Modal Dialogs**: Detailed information popups
- **Query History**: Track previous assistant queries

---

## 🔒 Security Features

- **JWT Authentication**: Token-based auth
- **Role-based Access**: Admin vs regular user
- **Protected Routes**: Frontend route guards
- **Input Validation**: Pydantic models for API validation
- **CORS Configuration**: Controlled cross-origin requests

---

## 📊 Data Sources

- **Primary Dataset**: `online_retail_II.csv`
  - 1M+ transactions
  - Multiple countries
  - Date range: 2009-2011
  - Columns: Invoice, StockCode, Description, Quantity, InvoiceDate, Price, Customer ID, Country

---

## 🧪 Testing

### Backend Testing

```bash
# Test model training
python main.py --data_path online_retail_II.csv

# Test API
curl http://localhost:8000/
curl http://localhost:8000/forecast
```

### Frontend Testing

- Open browser console for errors
- Check Network tab for API calls
- Verify all routes load correctly

---

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**:

   - `GEMINI_API_KEY`: Gemini API key
   - `GANACHE_RPC_URL`: Blockchain RPC endpoint
   - `GANACHE_PRIVATE_KEY`: Wallet private key
   - `FORECAST_CONTRACT_ADDRESS`: Deployed contract address

2. **Backend**:

   - Use production ASGI server (Gunicorn + Uvicorn workers)
   - Set up proper CORS origins
   - Use environment-based configuration

3. **Frontend**:
   - Build for production: `npm run build`
   - Serve static files via CDN or web server
   - Configure API base URL

---

## 📝 License

This project is proprietary software.

---

## 👥 Contributing

This is a private project. For questions or issues, contact the development team.

---

## 🔮 Future Enhancements

- Real-time data streaming
- Advanced RAG system with vector database
- Multi-tenant support
- Mobile app
- Advanced analytics dashboard
- Integration with external CRMs (Salesforce, HubSpot)

---

## 📞 Support

For technical support or questions:

- Check API documentation: http://localhost:8000/docs
- Review code comments in source files
- Check console logs for errors

---

**Built with ❤️ using modern web technologies and AI**
