import { motion } from 'framer-motion'
import html2canvas from 'html2canvas'

export function ExportChart({ chartId, filename = 'chart' }) {
  const exportPNG = async () => {
    const element = document.getElementById(chartId)
    if (!element) return

    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#0B1210',
        scale: 2,
      })
      const url = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `${filename}.png`
      link.href = url
      link.click()
    } catch (error) {
      console.error('Export failed:', error)
    }
  }

  const exportCSV = (data, filename) => {
    if (!data || data.length === 0) return

    const headers = Object.keys(data[0])
    const csv = [
      headers.join(','),
      ...data.map(row => headers.map(header => row[header]).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = `${filename}.csv`
    link.href = url
    link.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="flex gap-2">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={exportPNG}
        className="px-3 py-1.5 text-xs rounded-md font-medium"
        style={{
          background: 'rgba(25, 213, 122, 0.1)',
          border: '1px solid rgba(25, 213, 122, 0.3)',
          color: '#19D57A',
        }}
      >
        📥 PNG
      </motion.button>
    </div>
  )
}

export function ExportCSVButton({ data, filename }) {
  const exportCSV = () => {
    if (!data || data.length === 0) return

    const headers = Object.keys(data[0])
    const csv = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = row[header]
        return typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value
      }).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = `${filename}.csv`
    link.href = url
    link.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={exportCSV}
      className="px-3 py-1.5 text-xs rounded-md font-medium"
      style={{
        background: 'rgba(46, 124, 246, 0.1)',
        border: '1px solid rgba(46, 124, 246, 0.3)',
        color: '#2E7CF6',
      }}
    >
      📊 CSV
    </motion.button>
  )
}

