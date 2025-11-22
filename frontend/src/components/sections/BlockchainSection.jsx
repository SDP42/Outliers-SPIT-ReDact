import React, { useEffect, useState } from 'react'
import { fetchHashes } from '../../api/hash'

function BlockchainSection() {
  const [hashes, setHashes] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showTooltip, setShowTooltip] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchHashes()
        setHashes(data)
      } catch (e) {
        setError('Failed to load hashes')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <p>Loading blockchain integrity data...</p>
  if (error) return <p className="text-red-400">{error}</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Blockchain Integrity</h2>
          <p className="text-sm text-slate-400">Cryptographic proofs of your cleaned dataset.</p>
        </div>
        <div className="relative">
          <button
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-md border border-slate-600"
          >
            Why blockchain?
          </button>
          {showTooltip && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-md p-3 text-xs shadow-xl z-10">
              Blockchain hashing (SHA-256 + Merkle root) ensures that any change in the
              underlying dataset is immediately detectable, providing tamper-evident audit
              trails for forecasts and CRM decisions.
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-2">Dataset SHA-256 Hash</h3>
          <p className="text-xs break-all font-mono bg-slate-950 border border-slate-800 rounded-md p-2">
            {hashes?.file_sha256}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-2">Merkle Root (Row-Level)</h3>
          <p className="text-xs break-all font-mono bg-slate-950 border border-slate-800 rounded-md p-2">
            {hashes?.merkle_root}
          </p>
        </div>
      </div>
    </div>
  )
}

export default BlockchainSection
