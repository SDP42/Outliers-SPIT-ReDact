import React, { useEffect, useMemo, useState } from 'react'
import { Bar, Pie } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { fetchCrm } from '../../api/crm'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

function CrmSection() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [segmentFilter, setSegmentFilter] = useState('')
  const [minMonetary, setMinMonetary] = useState('')
  const [maxMonetary, setMaxMonetary] = useState('')
  const [searchId, setSearchId] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchCrm()
        setRows(data)
      } catch (e) {
        setError('Failed to load CRM data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (segmentFilter && r.segment !== segmentFilter) return false
      if (minMonetary && r.monetary < Number(minMonetary)) return false
      if (maxMonetary && r.monetary > Number(maxMonetary)) return false
      return true
    })
  }, [rows, segmentFilter, minMonetary, maxMonetary])

  const segmentCounts = useMemo(() => {
    const counts = {}
    filtered.forEach((r) => {
      counts[r.segment] = (counts[r.segment] || 0) + 1
    })
    return counts
  }, [filtered])

  const segmentRevenue = useMemo(() => {
    const rev = {}
    filtered.forEach((r) => {
      rev[r.segment] = (rev[r.segment] || 0) + r.monetary
    })
    return rev
  }, [filtered])

  if (loading) return <p>Loading CRM data...</p>
  if (error) return <p className="text-red-400">{error}</p>

  const uniqueSegments = Array.from(new Set(rows.map((r) => r.segment))).sort()

  const countLabels = Object.keys(segmentCounts)
  const countValues = Object.values(segmentCounts)
  const revenueLabels = Object.keys(segmentRevenue)
  const revenueValues = Object.values(segmentRevenue)

  const barData = {
    labels: countLabels,
    datasets: [
      {
        label: 'Customers',
        data: countValues,
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
      },
    ],
  }

  const pieData = {
    labels: revenueLabels,
    datasets: [
      {
        data: revenueValues,
        backgroundColor: [
          '#10b981',
          '#3b82f6',
          '#f97316',
          '#ef4444',
          '#8b5cf6',
          '#14b8a6',
          '#eab308',
        ],
      },
    ],
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">CRM Segmentation</h2>
          <p className="text-sm text-slate-400">RFM-based customer segments with filters, charts, and customer lookup.</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div>
            <label className="block text-xs mb-1">Search Customer ID</label>
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter exact Customer ID"
              className="bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 lg:col-span-1">
          <h3 className="text-sm font-semibold">Segment Filters</h3>
          <div className="space-y-2 text-sm">
            <div>
              <label className="block text-xs mb-1">Segment</label>
              <select
                value={segmentFilter}
                onChange={(e) => setSegmentFilter(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-md px-2 py-1 text-sm"
              >
                <option value="">All</option>
                {uniqueSegments.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs mb-1">Min Monetary</label>
                <input
                  type="number"
                  className="w-full bg-slate-800 border border-slate-700 rounded-md px-2 py-1 text-sm"
                  value={minMonetary}
                  onChange={(e) => setMinMonetary(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs mb-1">Max Monetary</label>
                <input
                  type="number"
                  className="w-full bg-slate-800 border border-slate-700 rounded-md px-2 py-1 text-sm"
                  value={maxMonetary}
                  onChange={(e) => setMaxMonetary(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 lg:col-span-1">
          <h3 className="text-sm font-semibold mb-2">Customers per Segment</h3>
          <Bar
            data={barData}
            options={{
              plugins: { legend: { labels: { color: '#e5e7eb' } } },
              scales: {
                x: { ticks: { color: '#9ca3af' }, grid: { color: '#1f2937' } },
                y: { ticks: { color: '#9ca3af' }, grid: { color: '#1f2937' } },
              },
            }}
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 lg:col-span-1">
          <h3 className="text-sm font-semibold mb-2">Revenue by Segment</h3>
          <Pie
            data={pieData}
            options={{
              plugins: { legend: { labels: { color: '#e5e7eb' } } },
            }}
          />
        </div>
      </div>
      {searchId && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          {(() => {
            const match = rows.find((r) => String(r.customer_id) === searchId.trim())
            if (!match) {
              return <p className="text-sm text-slate-400">No customer found with ID {searchId}.</p>
            }
            return (
              <div className="space-y-2 text-sm">
                <h3 className="text-sm font-semibold mb-1">Customer {match.customer_id}</h3>
                <p>
                  <span className="text-slate-400">Segment:</span> {match.segment}
                </p>
                <p>
                  <span className="text-slate-400">Recency (days):</span> {match.recency}
                </p>
                <p>
                  <span className="text-slate-400">Frequency:</span> {match.frequency}
                </p>
                <p>
                  <span className="text-slate-400">Monetary:</span> {match.monetary.toFixed(2)}
                </p>
                <p>
                  <span className="text-slate-400">Last purchase:</span> {match.last_purchase}
                </p>
                {typeof match.R_score !== 'undefined' && (
                  <p>
                    <span className="text-slate-400">RFM scores:</span> R={match.R_score}, F={match.F_score}, M={
                      match.M_score
                    }
                  </p>
                )}
              </div>
            )
          })()}
        </div>
      )}
    </div>
  )
}

export default CrmSection
