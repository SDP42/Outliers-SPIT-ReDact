# Advanced Blockchain Feature - Usage Guide

## Overview

The Advanced Blockchain feature allows you to store forecasted sales values on a blockchain (Ganache) using a smart contract, making predictions immutable records on-chain.

## Prerequisites

1. **Ganache** - Local Ethereum blockchain for development
2. **Node.js** - For running Ganache
3. **Python packages** - `web3`, `py-solc-x` (already in requirements.txt)

## Step-by-Step Setup

### 1. Install Ganache

```bash
npm install -g ganache
```

### 2. Start Ganache

```bash
ganache
```

Ganache will start and display:

- **RPC Server**: `http://127.0.0.1:7545` (default)
- **10 test accounts** with private keys
- **100 ETH** in each account

**Important**: Keep Ganache running while using the blockchain features.

### 3. Get Your Private Key

From the Ganache output, copy one of the private keys:

- Example: `0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef`
- **Never share this key** - it's for development only

### 4. Deploy the Smart Contract

```bash
# Set your private key (use one from Ganache)
export GANACHE_PRIVATE_KEY="0x..."  # Your private key here

# Deploy the contract
cd "/Users/swayampanchal/Downloads/CRM Project 5"
python blockchain/deploy.py
```

**Expected Output:**

```json
{
  "contract_address": "0x1234567890abcdef1234567890abcdef12345678",
  "tx_hash": "0x...",
  "block_number": 1,
  "abi_path": "blockchain/ForecastStorage.abi.json"
}
```

**Copy the `contract_address`** - you'll need it in the UI.

### 5. Configure in Frontend

1. Navigate to **Advanced Blockchain** page
2. Enter the following:
   - **Ganache RPC URL**: `http://127.0.0.1:7545` (default, already filled)
   - **Private Key**: The private key you used for deployment (from Ganache)
   - **Contract Address**: The `contract_address` from deployment output

### 6. Store Forecast on Blockchain

1. Ensure you have forecast data (generate a forecast first)
2. Click **"Store Forecast on Blockchain"**
3. Wait for transaction confirmation
4. You'll see:
   - Transaction hash
   - Block number
   - Contract address

### 7. Retrieve Stored Forecast

1. Enter the **Contract Address** (if not already filled)
2. Click **"Get Stored Forecast"**
3. View the latest forecast value stored on-chain

## Troubleshooting

### "Unable to connect to Ethereum node"

- **Solution**: Make sure Ganache is running on port 7545

### "Insufficient funds"

- **Solution**: Use a different Ganache account with ETH

### "Contract not found"

- **Solution**: Verify the contract address is correct and was deployed successfully

### "Invalid private key"

- **Solution**: Ensure the private key starts with `0x` and is 66 characters long

## Smart Contract Details

The `ForecastStorage.sol` contract:

- Stores a single final forecasted sales value
- Tracks total number of forecasts stored
- Provides `storeForecast(uint256)` function
- Provides `getLatestForecast()` view function

## Security Notes

⚠️ **Important**:

- Ganache is for **development only**
- Private keys are **not secure** in Ganache
- Never use real private keys or real ETH
- This is a local test blockchain

## Example Workflow

1. Start Ganache: `ganache`
2. Deploy contract: `export GANACHE_PRIVATE_KEY="0x..."; python blockchain/deploy.py`
3. Copy contract address from output
4. In UI: Enter private key and contract address
5. Generate a forecast (if not already done)
6. Click "Store Forecast on Blockchain"
7. Verify transaction in Ganache logs
8. Click "Get Stored Forecast" to retrieve

## API Endpoints

- `POST /blockchain/store_forecast` - Store forecast value
- `GET /blockchain/get_forecast` - Retrieve stored forecast

Both endpoints require:

- `rpc_url`: Ganache RPC URL
- `private_key`: Account private key
- `contract_address`: Deployed contract address
