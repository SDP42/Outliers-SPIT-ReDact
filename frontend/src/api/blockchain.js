import { apiClient } from './client'

export async function storeForecastOnChain(forecastValue, rpcUrl, privateKey, contractAddress) {
  const res = await apiClient.get('/blockchain/store_forecast', {
    params: {
      forecast_value: forecastValue,
      rpc_url: rpcUrl,
      private_key: privateKey,
      contract_address: contractAddress,
    }
  })
  return res.data
}

export async function getForecastFromChain(rpcUrl, contractAddress) {
  const res = await apiClient.get('/blockchain/get_forecast', {
    params: {
      rpc_url: rpcUrl,
      contract_address: contractAddress,
    }
  })
  return res.data
}

