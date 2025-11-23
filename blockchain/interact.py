import json
import os
from pathlib import Path
from typing import Any, Dict

from web3 import Web3


BASE_DIR = Path(__file__).resolve().parent


def load_contract(
    web3: Web3,
    contract_address: str,
    abi_path: str,
):
    with open(abi_path, "r", encoding="utf-8") as f:
        abi = json.load(f)
    return web3.eth.contract(address=web3.to_checksum_address(contract_address), abi=abi)


def store_forecast_value(
    rpc_url: str,
    private_key: str,
    contract_address: str,
    abi_path: str,
    value: int,
) -> Dict[str, Any]:
    """Store the final forecast value on-chain using Ganache or similar.

    Parameters
    ----------
    rpc_url : str
        HTTP RPC URL for the Ethereum node (e.g., Ganache: http://127.0.0.1:7545).
    private_key : str
        Private key of the account used to send the transaction.
    contract_address : str
        Deployed contract address for ForecastStorage.
    abi_path : str
        Path to the compiled contract ABI JSON file.
    value : int
        Final forecast value to store.
    """
    web3 = Web3(Web3.HTTPProvider(rpc_url))
    if not web3.is_connected():
        raise RuntimeError("Unable to connect to Ethereum node.")

    account = web3.eth.account.from_key(private_key)

    contract = load_contract(web3, contract_address, abi_path)

    nonce = web3.eth.get_transaction_count(account.address)
    tx = contract.functions.storeForecast(value).build_transaction(
        {
            "from": account.address,
            "nonce": nonce,
            "gas": 200000,
            "gasPrice": web3.to_wei("1", "gwei"),
        }
    )

    signed = account.sign_transaction(tx)
    tx_hash = web3.eth.send_raw_transaction(signed.raw_transaction)
    receipt = web3.eth.wait_for_transaction_receipt(tx_hash)

    return {
        "tx_hash": tx_hash.hex(),
        "status": receipt.status,
        "block_number": receipt.blockNumber,
        "contract_address": contract_address,
    }


def get_forecast_value(
    rpc_url: str,
    contract_address: str,
    abi_path: str,
) -> Dict[str, Any]:
    """Get the latest forecast value from the contract."""
    web3 = Web3(Web3.HTTPProvider(rpc_url))
    if not web3.is_connected():
        raise RuntimeError("Unable to connect to Ethereum node.")

    contract = load_contract(web3, contract_address, abi_path)
    
    try:
        latest_value = contract.functions.getLatestForecast().call()
        total_forecasts = contract.functions.totalForecasts().call()
        
        return {
            "latest_value": latest_value,
            "total_forecasts": total_forecasts,
            "contract_address": contract_address,
        }
    except Exception as e:
        return {
            "error": str(e),
            "contract_address": contract_address,
        }


if __name__ == "__main__":
    # Example usage with environment variables. Adjust as needed.
    RPC_URL = os.getenv("GANACHE_RPC_URL", "http://127.0.0.1:7545")
    PRIVATE_KEY = os.getenv("GANACHE_PRIVATE_KEY", "")
    CONTRACT_ADDRESS = os.getenv("FORECAST_CONTRACT_ADDRESS", "")
    ABI_PATH = os.getenv("FORECAST_CONTRACT_ABI", "ForecastStorage.abi.json")

    if not PRIVATE_KEY or not CONTRACT_ADDRESS:
        raise SystemExit(
            "Set GANACHE_RPC_URL, GANACHE_PRIVATE_KEY, FORECAST_CONTRACT_ADDRESS, "
            "and FORECAST_CONTRACT_ABI environment variables before running."
        )

    result = store_forecast_value(
        rpc_url=RPC_URL,
        private_key=PRIVATE_KEY,
        contract_address=CONTRACT_ADDRESS,
        abi_path=ABI_PATH,
        value=0,
    )
    print("Transaction result:", result)
