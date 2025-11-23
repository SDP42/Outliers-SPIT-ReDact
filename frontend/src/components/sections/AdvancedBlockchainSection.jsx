import React, { useState, useEffect } from 'react'
import { storeForecastOnChain, getForecastFromChain } from '../../api/blockchain'
import { fetchForecast } from '../../api/forecast'

function AdvancedBlockchainSection() {
  const [forecastData, setForecastData] = useState(null)
  const [rpcUrl, setRpcUrl] = useState('http://127.0.0.1:7545')
  const [privateKey, setPrivateKey] = useState('')
  const [contractAddress, setContractAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [storedForecast, setStoredForecast] = useState(null)

  useEffect(() => {
    const loadForecast = async () => {
      try {
        const data = await fetchForecast()
        if (data && data.length > 0) {
          const totalForecast = data.reduce((sum, item) => sum + (Number(item.yhat) || 0), 0)
          setForecastData({
            total: totalForecast,
            points: data.length,
            latest: data[data.length - 1]?.yhat || 0
          })
        }
      } catch (e) {
        console.error('Failed to load forecast:', e)
      }
    }
    loadForecast()
  }, [])

  const handleStoreForecast = async () => {
    if (!forecastData) {
      setError('No forecast data available. Please generate a forecast first.')
      return
    }

    if (!privateKey || !contractAddress) {
      setError('Please provide both Private Key and Contract Address')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await storeForecastOnChain(
        forecastData.total,
        rpcUrl,
        privateKey,
        contractAddress
      )

      if (response.success) {
        setResult(response)
        setError('')
      } else {
        setError(response.error || 'Failed to store forecast on blockchain')
        setResult(null)
      }
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'Failed to store forecast')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const handleGetForecast = async () => {
    if (!contractAddress) {
      setError('Please provide Contract Address')
      return
    }

    setLoading(true)
    setError('')
    setStoredForecast(null)

    try {
      const response = await getForecastFromChain(rpcUrl, contractAddress)
      
      if (response.error) {
        setError(response.error)
      } else {
        setStoredForecast(response)
        setError('')
      }
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'Failed to retrieve forecast')
      setStoredForecast(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ marginBottom: '32px' }}>
      <div className="space-y-6" style={{ paddingBottom: '24px' }}>
      <div>
        <h2 className="text-3xl font-bold text-white font-serif tracking-wide">
          Advanced Blockchain Forecast Storage
        </h2>
        <p className="text-classic-slate mt-1">
          Deploy and interact with a smart contract to store forecasted sales values on the blockchain,
          making predictions immutable records on-chain.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="glass-card space-y-6" style={{ padding: '24px' }}>
          <div>
            <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
              Current Forecast Data
            </h3>
            {forecastData ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-classic-slate text-sm">Total Forecasted Sales</span>
                  <span className="text-2xl font-bold text-classic-gold font-serif">
                    {forecastData.total.toFixed(0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-classic-slate text-sm">Forecast Points</span>
                  <span className="text-white font-medium">{forecastData.points} days</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-classic-slate text-sm">Latest Daily Forecast</span>
                  <span className="text-white font-medium">{forecastData.latest.toFixed(0)}</span>
                </div>
              </div>
            ) : (
              <p className="text-classic-slate text-sm">No forecast data available. Generate a forecast first.</p>
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
              Blockchain Configuration
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-classic-slate mb-2">Ganache RPC URL</label>
                <input
                  type="text"
                  value={rpcUrl}
                  onChange={(e) => setRpcUrl(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded px-4 py-2 focus:ring-2 focus:ring-classic-gold focus:outline-none"
                  placeholder="http://127.0.0.1:7545"
                />
              </div>
              <div>
                <label className="block text-sm text-classic-slate mb-2">Private Key</label>
                <input
                  type="password"
                  value={privateKey}
                  onChange={(e) => setPrivateKey(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded px-4 py-2 focus:ring-2 focus:ring-classic-gold focus:outline-none"
                  placeholder="0x..."
                />
                <p className="text-xs text-classic-slate mt-1">From Ganache account</p>
              </div>
              <div>
                <label className="block text-sm text-classic-slate mb-2">Contract Address</label>
                <input
                  type="text"
                  value={contractAddress}
                  onChange={(e) => setContractAddress(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded px-4 py-2 focus:ring-2 focus:ring-classic-gold focus:outline-none"
                  placeholder="0x..."
                />
                <p className="text-xs text-classic-slate mt-1">Deployed ForecastStorage contract address</p>
              </div>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={handleStoreForecast}
              disabled={loading || !forecastData}
              className="flex-1 bg-classic-gold hover:bg-yellow-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-classic-navy font-semibold px-6 py-3 rounded shadow-lg transition-all duration-300"
            >
              {loading ? 'Storing...' : 'Store Forecast on Blockchain'}
            </button>
            <button
              onClick={handleGetForecast}
              disabled={loading}
              className="flex-1 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded shadow-lg transition-all duration-300"
            >
              {loading ? 'Loading...' : 'Get Stored Forecast'}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {error && (
            <div className="glass-card border border-red-500/30" style={{ padding: '24px' }}>
              <h3 className="text-lg font-semibold text-red-400 font-serif mb-2">Error</h3>
              <p className="text-sm text-red-300">{error}</p>
              {error.includes('instructions') && (
                <div className="mt-4 text-xs text-classic-slate space-y-2">
                  <p><strong>Setup Instructions:</strong></p>
                  <ol className="list-decimal list-inside space-y-1 ml-2">
                    <li>Install Ganache: npm install -g ganache</li>
                    <li>Start Ganache: ganache</li>
                    <li>Deploy contract using deploy.py script</li>
                    <li>Copy contract address and private key from Ganache</li>
                    <li>Enter them in the form above</li>
                  </ol>
                </div>
              )}
            </div>
          )}

          {result && (
            <div className="glass-card border border-green-500/30" style={{ padding: '24px' }}>
              <h3 className="text-lg font-semibold text-green-400 font-serif mb-4">✅ Transaction Successful</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-classic-slate">Transaction Hash:</span>
                  <span className="text-white font-mono text-xs break-all">{result.tx_hash}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-classic-slate">Block Number:</span>
                  <span className="text-white">{result.block_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-classic-slate">Contract Address:</span>
                  <span className="text-white font-mono text-xs break-all">{result.contract_address}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-classic-slate">Stored Value:</span>
                  <span className="text-classic-gold font-bold">{result.forecast_value?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {storedForecast && !storedForecast.error && (
            <div className="glass-card border border-blue-500/30" style={{ padding: '24px' }}>
              <h3 className="text-lg font-semibold text-blue-400 font-serif mb-4">📊 Stored Forecast Data</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-classic-slate">Latest Value:</span>
                  <span className="text-classic-gold font-bold text-lg">
                    {storedForecast.latest_value?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-classic-slate">Total Forecasts:</span>
                  <span className="text-white">{storedForecast.total_forecasts}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-classic-slate">Contract Address:</span>
                  <span className="text-white font-mono text-xs break-all">{storedForecast.contract_address}</span>
                </div>
              </div>
            </div>
          )}

          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
              How It Works
            </h3>
            <ul className="space-y-3 text-sm text-classic-slate">
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Smart contract deployed on Ganache local blockchain</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Forecast values stored as immutable records on-chain</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Each forecast includes timestamp and sender address</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Predictions become tamper-proof blockchain records</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}

export default AdvancedBlockchainSection

