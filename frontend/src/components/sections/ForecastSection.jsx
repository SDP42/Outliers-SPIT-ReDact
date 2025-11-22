import React, { useEffect, useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { fetchForecast, fetchForecastFromDate } from '../../api/forecast'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend)

function ForecastSection() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [explanations, setExplanations] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchForecast()
        setData(res)
        if (res.length > 0 && !selectedDate) {
          // Default the selected date to the last available historical date
          // (frontend does not know this exactly, so we just use today).
          const today = new Date().toISOString().slice(0, 10)
          setSelectedDate(today)
        }
      } catch (e) {
        setError('Failed to load forecast')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleRunFromDate = async () => {
    if (!selectedDate) return
    setLoading(true)
    setError('')
    try {
      const res = await fetchForecastFromDate(selectedDate)
      setData(res.points)
      setExplanations(res.explanations)
    } catch (e) {
      setError('Failed to run what-if forecast from selected date')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <p>Loading forecast...</p>
  if (error) return <p className="text-red-400">{error}</p>

  const labels = data.map((d) => d.date)
  const yhat = data.map((d) => d.yhat)

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Predicted Sales',
        data: yhat,
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        tension: 0.3,
      },
    ],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: { display: true, labels: { color: '#e5e7eb' } },
    },
    scales: {
      x: { ticks: { color: '#9ca3af' }, grid: { color: '#1f2937' } },
      y: { ticks: { color: '#9ca3af' }, grid: { color: '#1f2937' } },
    },
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">4-Week Sales Forecast</h2>
          <p className="text-sm text-slate-400">Best Model Selected: Random Forest (tree-based, holiday-aware)</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div>
            <label className="block text-xs mb-1">What-if start date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-sm"
            />
          </div>
          <button
            onClick={handleRunFromDate}
            className="mt-5 bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-3 py-1.5 rounded-md text-sm font-medium"
          >
            Forecast from date
          </button>
        </div>
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <Line data={chartData} options={options} />
      </div>
      {explanations.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm space-y-2">
          <h3 className="text-sm font-semibold mb-1">Why the model predicts these values</h3>
          <p className="text-xs text-slate-400 mb-1">
            Explanations are heuristic and reflect the model's view of recent demand, calendar
            seasonality (weekends, months), and Indian holidays around each forecasted date.
          </p>
          <ul className="space-y-1 max-h-48 overflow-y-auto">
            {explanations.slice(0, 10).map((e) => (
              <li key={e.date} className="flex gap-2">
                <span className="w-24 text-slate-400 text-xs">{e.date}</span>
                <span>{e.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default ForecastSection
