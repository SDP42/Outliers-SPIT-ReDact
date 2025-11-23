"""
Deploy ForecastStorage smart contract to Ganache
"""
import json
import os
from pathlib import Path
from typing import Dict, Any

from web3 import Web3
from solcx import compile_source, install_solc, set_solc_version


BASE_DIR = Path(__file__).resolve().parent


def compile_contract(contract_source: str) -> Dict[str, Any]:
    """Compile Solidity contract."""
    install_solc('0.8.0')
    set_solc_version('0.8.0')
    
    compiled = compile_source(contract_source, output_values=['abi', 'bin'])
    contract_id, contract_interface = compiled.popitem()
    return contract_interface


def deploy_contract(
    rpc_url: str,
    private_key: str,
    contract_source: str,
) -> Dict[str, Any]:
    """Deploy contract to Ganache network."""
    web3 = Web3(Web3.HTTPProvider(rpc_url))
    
    if not web3.is_connected():
        raise RuntimeError("Unable to connect to Ethereum node.")
    
    # Compile contract
    contract_interface = compile_contract(contract_source)
    
    # Get account
    account = web3.eth.account.from_key(private_key)
    
    # Create contract
    ForecastStorage = web3.eth.contract(
        abi=contract_interface['abi'],
        bytecode=contract_interface['bin']
    )
    
    # Build transaction
    nonce = web3.eth.get_transaction_count(account.address)
    transaction = ForecastStorage.constructor().build_transaction({
        'from': account.address,
        'nonce': nonce,
        'gas': 2000000,
        'gasPrice': web3.to_wei('1', 'gwei'),
    })
    
    # Sign and send
    signed = account.sign_transaction(transaction)
    tx_hash = web3.eth.send_raw_transaction(signed.raw_transaction)
    receipt = web3.eth.wait_for_transaction_receipt(tx_hash)
    
    # Save ABI
    abi_path = BASE_DIR / 'ForecastStorage.abi.json'
    with open(abi_path, 'w') as f:
        json.dump(contract_interface['abi'], f, indent=2)
    
    return {
        'contract_address': receipt.contractAddress,
        'tx_hash': tx_hash.hex(),
        'block_number': receipt.blockNumber,
        'abi_path': str(abi_path),
    }


if __name__ == '__main__':
    RPC_URL = os.getenv('GANACHE_RPC_URL', 'http://127.0.0.1:7545')
    PRIVATE_KEY = os.getenv('GANACHE_PRIVATE_KEY', '')
    
    if not PRIVATE_KEY:
        print("Set GANACHE_PRIVATE_KEY environment variable")
        exit(1)
    
    contract_source = (BASE_DIR / 'forecast_contract.sol').read_text()
    
    result = deploy_contract(RPC_URL, PRIVATE_KEY, contract_source)
    print(json.dumps(result, indent=2))

