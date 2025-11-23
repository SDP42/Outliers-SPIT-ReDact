import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import 'echarts-gl'

export function Forecast3DChart({ data, containerId }) {
  const chartRef = useRef(null)

  useEffect(() => {
    if (!data || data.length === 0) return

    const chart = echarts.init(document.getElementById(containerId))
    chartRef.current = chart

    const dates = data.map(d => d.date)
    const values = data.map(d => d.yhat || d.value || 0)

    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(18, 26, 24, 0.95)',
        borderColor: '#19D57A',
        textStyle: { color: '#f8f5f2' },
      },
      xAxis3D: {
        type: 'category',
        data: dates,
        nameTextStyle: { color: '#8892b0' },
        axisLine: { lineStyle: { color: '#19D57A' } },
      },
      yAxis3D: {
        type: 'value',
        nameTextStyle: { color: '#8892b0' },
        axisLine: { lineStyle: { color: '#19D57A' } },
      },
      zAxis3D: {
        type: 'value',
        nameTextStyle: { color: '#8892b0' },
        axisLine: { lineStyle: { color: '#19D57A' } },
      },
      grid3D: {
        boxWidth: 200,
        boxDepth: 80,
        viewControl: {
          projection: 'perspective',
          autoRotate: true,
          autoRotateSpeed: 10,
          rotateSensitivity: 1,
        },
        light: {
          main: {
            intensity: 1.2,
            shadow: true,
          },
          ambient: {
            intensity: 0.3,
          },
        },
      },
      series: [
        {
          type: 'bar3D',
          data: values.map((value, index) => [index, value, 0]),
          shading: 'lambert',
          itemStyle: {
            color: (params) => {
              const colors = ['#19D57A', '#2E7CF6', '#d4af37']
              return colors[params.dataIndex % colors.length]
            },
            opacity: 0.8,
          },
          emphasis: {
            itemStyle: {
              color: '#19D57A',
            },
          },
        },
      ],
    }

    chart.setOption(option)

    return () => {
      chart.dispose()
    }
  }, [data, containerId])

  return <div id={containerId} style={{ width: '100%', height: '500px' }} />
}

export function CRM3DPointCloud({ data, containerId }) {
  const chartRef = useRef(null)

  useEffect(() => {
    if (!data || data.length === 0) return

    const chart = echarts.init(document.getElementById(containerId))
    chartRef.current = chart

    const scatterData = data.map(customer => [
      customer.recency || 0,
      customer.frequency || 0,
      customer.monetary || 0,
    ])

    const segmentColors = {
      'Champions': '#d4af37',
      'Loyal Customers': '#19D57A',
      'At-Risk': '#fbbf24',
      'Hibernating': '#8892b0',
      'Potential Loyalists': '#2E7CF6',
      'New Customers': '#a78bfa',
    }

    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(18, 26, 24, 0.95)',
        borderColor: '#19D57A',
        textStyle: { color: '#f8f5f2' },
      },
      xAxis3D: {
        type: 'value',
        name: 'Recency',
        nameTextStyle: { color: '#8892b0' },
        axisLine: { lineStyle: { color: '#19D57A' } },
      },
      yAxis3D: {
        type: 'value',
        name: 'Frequency',
        nameTextStyle: { color: '#8892b0' },
        axisLine: { lineStyle: { color: '#19D57A' } },
      },
      zAxis3D: {
        type: 'value',
        name: 'Monetary',
        nameTextStyle: { color: '#8892b0' },
        axisLine: { lineStyle: { color: '#19D57A' } },
      },
      grid3D: {
        boxWidth: 200,
        boxHeight: 200,
        boxDepth: 200,
        viewControl: {
          projection: 'perspective',
          autoRotate: false,
          rotateSensitivity: 1,
          zoomSensitivity: 1,
          panSensitivity: 1,
        },
        light: {
          main: {
            intensity: 1.2,
            shadow: true,
          },
          ambient: {
            intensity: 0.3,
          },
        },
      },
      series: [
        {
          type: 'scatter3D',
          data: scatterData,
          symbolSize: 8,
          itemStyle: {
            color: '#19D57A',
            opacity: 0.6,
          },
          emphasis: {
            itemStyle: {
              color: '#2E7CF6',
              opacity: 1,
            },
          },
        },
      ],
    }

    chart.setOption(option)

    return () => {
      chart.dispose()
    }
  }, [data, containerId])

  return <div id={containerId} style={{ width: '100%', height: '500px' }} />
}

export function Trend3DChart({ data, containerId }) {
  const chartRef = useRef(null)

  useEffect(() => {
    if (!data || data.length === 0) return

    const chart = echarts.init(document.getElementById(containerId))
    chartRef.current = chart

    const sectors = [...new Set(data.map(d => d.sector))]
    const products = [...new Set(data.map(d => d.product))]

    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(18, 26, 24, 0.95)',
        borderColor: '#19D57A',
        textStyle: { color: '#f8f5f2' },
      },
      xAxis3D: {
        type: 'category',
        data: products.slice(0, 10),
        nameTextStyle: { color: '#8892b0' },
        axisLine: { lineStyle: { color: '#19D57A' } },
      },
      yAxis3D: {
        type: 'value',
        name: 'Engagement',
        nameTextStyle: { color: '#8892b0' },
        axisLine: { lineStyle: { color: '#19D57A' } },
      },
      zAxis3D: {
        type: 'category',
        data: sectors,
        nameTextStyle: { color: '#8892b0' },
        axisLine: { lineStyle: { color: '#19D57A' } },
      },
      grid3D: {
        boxWidth: 200,
        boxDepth: 100,
        viewControl: {
          projection: 'perspective',
          autoRotate: true,
          autoRotateSpeed: 5,
        },
        light: {
          main: {
            intensity: 1.2,
            shadow: true,
          },
          ambient: {
            intensity: 0.3,
          },
        },
      },
      series: [
        {
          type: 'bar3D',
          data: data.slice(0, 30).map((d, i) => [
            products.indexOf(d.product),
            d.engagement_score || d.trend_score || 0,
            sectors.indexOf(d.sector),
          ]),
          shading: 'lambert',
          itemStyle: {
            color: (params) => {
              const colors = ['#19D57A', '#2E7CF6', '#d4af37', '#fbbf24']
              return colors[params.dataIndex % colors.length]
            },
            opacity: 0.8,
          },
        },
      ],
    }

    chart.setOption(option)

    return () => {
      chart.dispose()
    }
  }, [data, containerId])

  return <div id={containerId} style={{ width: '100%', height: '500px' }} />
}

