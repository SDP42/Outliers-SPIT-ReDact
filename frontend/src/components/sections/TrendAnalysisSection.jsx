import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { fetchTrends, fetchTrendSectors } from "../../api/trends";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function TrendAnalysisSection() {
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [selectedSector, setSelectedSector] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const sectorsRes = await fetchTrendSectors();
        setSectors(sectorsRes.sectors || []);

        const trendsRes = await fetchTrends(null, 20);
        setTrendingProducts(trendsRes.trending_products || []);
      } catch (e) {
        setError("Failed to load trend analysis data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSectorChange = async (sector) => {
    setSelectedSector(sector);
    setLoading(true);
    setError("");
    try {
      const res = await fetchTrends(sector || null, 20);
      setTrendingProducts(res.trending_products || []);
    } catch (e) {
      setError("Failed to load trends for selected sector");
    } finally {
      setLoading(false);
    }
  };

  if (loading && trendingProducts.length === 0) {
    return (
      <div className="h-96 flex items-center justify-center glass-card">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-classic-gold/30 border-t-classic-gold rounded-full animate-spin"></div>
          <p className="text-classic-gold animate-pulse font-medium tracking-widest uppercase text-xs">
            Analyzing Trends...
          </p>
        </div>
      </div>
    );
  }

  if (error && trendingProducts.length === 0) {
    return (
      <div className="h-96 flex items-center justify-center glass-card border-red-500/30">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  // Prepare chart data
  const topProducts = trendingProducts.slice(0, 10);
  const chartData = {
    labels: topProducts.map((p) => p.product),
    datasets: [
      {
        label: "Engagement Score",
        data: topProducts.map((p) => p.avg_engagement),
        backgroundColor: "rgba(212, 175, 55, 0.6)",
        borderColor: "#d4af37",
        borderWidth: 2,
      },
      {
        label: "Total Clicks",
        data: topProducts.map((p) => p.total_clicks / 100), // Scale down for visibility
        backgroundColor: "rgba(34, 197, 94, 0.4)",
        borderColor: "#22c55e",
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          color: "#8892b0",
        },
      },
      tooltip: {
        backgroundColor: "rgba(10, 25, 47, 0.9)",
        titleColor: "#d4af37",
        bodyColor: "#f8f5f2",
        borderColor: "rgba(212, 175, 55, 0.3)",
        borderWidth: 1,
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
        },
        ticks: {
          color: "#8892b0",
          font: {
            size: 10,
          },
        },
      },
      y: {
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
        },
        ticks: {
          color: "#8892b0",
        },
      },
    },
  };

  return (
    <div style={{ marginBottom: '32px' }}>
      <div className="space-y-6" style={{ paddingBottom: '24px' }}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white font-serif tracking-wide">
            Trend Analysis
          </h2>
          <p className="text-classic-slate mt-1">
            Discover trending products based on online engagement metrics
            (clicks, interactions) across different sectors.
          </p>
        </div>
        <div className="flex items-center space-x-4 bg-classic-navy/50 p-2 rounded-lg border border-classic-gold/20 backdrop-blur-sm">
          <span className="text-sm text-classic-slate">Sector:</span>
          <select
            value={selectedSector}
            onChange={(e) => handleSectorChange(e.target.value)}
            className="bg-classic-navy/80 border border-classic-gold/30 text-white rounded px-4 py-2 focus:ring-2 focus:ring-classic-gold focus:outline-none"
          >
            <option value="">All Sectors</option>
            {sectors.map((sector) => (
              <option key={sector} value={sector}>
                {sector.charAt(0).toUpperCase() + sector.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 glass-card relative overflow-hidden group" style={{ padding: '24px' }}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-classic-gold/5 rounded-full blur-3xl -mr-16 -mt-16 transition-all duration-700 group-hover:bg-classic-gold/10"></div>
          <div className="flex items-center justify-between mb-6 relative z-10">
            <h3 className="text-lg font-semibold text-white font-serif">
              Top Trending Products
            </h3>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-classic-gold"></span>
              <span className="text-xs text-classic-slate uppercase tracking-wider">
                Engagement
              </span>
            </div>
          </div>
          <div 
            className="relative z-10"
            style={{
              width: '100%',
              height: 'auto',
              minHeight: '360px',
              maxHeight: '500px',
            }}
          >
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card relative overflow-hidden" style={{ padding: '24px' }}>
            <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
              Analysis Summary
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-classic-slate text-sm">
                  Total Products
                </span>
                <span className="text-2xl font-bold text-classic-gold font-serif">
                  {trendingProducts.length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-classic-slate text-sm">
                  Sector Filter
                </span>
                <span className="text-white font-medium">
                  {selectedSector || "All"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-classic-slate text-sm">
                  Trending Status
                </span>
                <span className="text-green-400 font-medium flex items-center">
                  <svg
                    className="w-4 h-4 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    ></path>
                  </svg>
                  Active
                </span>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
              How It Works
            </h3>
            <ul className="space-y-3">
              <li className="text-sm text-classic-slate flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                ML model trained on engagement data (clicks, interactions)
              </li>
              <li className="text-sm text-classic-slate flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                Tracks products across 6 major sectors
              </li>
              <li className="text-sm text-classic-slate flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                Identifies trending products based on recent activity
              </li>
              <li className="text-sm text-classic-slate flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                Filter by sector to find domain-specific trends
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
          Trending Products List
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-classic-gold/20">
                <th className="text-left py-3 px-4 text-classic-slate text-sm font-semibold uppercase tracking-wider">
                  Rank
                </th>
                <th className="text-left py-3 px-4 text-classic-slate text-sm font-semibold uppercase tracking-wider">
                  Product
                </th>
                <th className="text-left py-3 px-4 text-classic-slate text-sm font-semibold uppercase tracking-wider">
                  Sector
                </th>
                <th className="text-left py-3 px-4 text-classic-slate text-sm font-semibold uppercase tracking-wider">
                  Clicks
                </th>
                <th className="text-left py-3 px-4 text-classic-slate text-sm font-semibold uppercase tracking-wider">
                  Interactions
                </th>
                <th className="text-left py-3 px-4 text-classic-slate text-sm font-semibold uppercase tracking-wider">
                  Engagement
                </th>
                <th className="text-left py-3 px-4 text-classic-slate text-sm font-semibold uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {trendingProducts.map((product, index) => (
                <tr
                  key={`${product.sector}-${product.product}`}
                  className="border-b border-classic-gold/5 hover:bg-classic-gold/5 transition-colors"
                >
                  <td className="py-3 px-4 text-white font-semibold">
                    #{index + 1}
                  </td>
                  <td className="py-3 px-4 text-white">{product.product}</td>
                  <td className="py-3 px-4 text-classic-slate capitalize">
                    {product.sector}
                  </td>
                  <td className="py-3 px-4 text-classic-slate">
                    {product.total_clicks.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-classic-slate">
                    {product.total_interactions.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-classic-gold font-semibold">
                    {product.avg_engagement.toFixed(0)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        product.trend_status === "trending"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-classic-slate/20 text-classic-slate"
                      }`}
                    >
                      {product.trend_status === "trending"
                        ? "🔥 Trending"
                        : "Stable"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </div>
  );
}

export default TrendAnalysisSection;
