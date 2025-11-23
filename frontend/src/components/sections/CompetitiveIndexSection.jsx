import React, { useEffect, useState } from "react";
import { Line, Radar } from "react-chartjs-2";
import { motion } from "framer-motion";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  RadialLinearScale,
  Filler,
} from "chart.js";
import {
  getCompetitiveIndex,
  getCompetitiveImpact,
} from "../../api/competitiveIndex";
import FadeSlideIn from "../motion/FadeSlideIn";
import StaggerGroup, { StaggerItem } from "../motion/StaggerGroup";
import HoverPulse from "../motion/HoverPulse";
import AnimatedCounter from "../common/AnimatedCounter";
import SkeletonLoader from "../common/SkeletonLoader";
import { toast } from "react-toastify";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  RadialLinearScale,
  Filler
);

function CompetitiveIndexSection() {
  const [indexData, setIndexData] = useState(null);
  const [impactData, setImpactData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadData();
    // Refresh every 5 minutes
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [index, impact] = await Promise.all([
        getCompetitiveIndex(),
        getCompetitiveImpact(),
      ]);

      // Check for errors in response
      if (index.error) {
        console.warn("Competitive index error:", index.error);
        setError(index.error);
        toast.warning(`Competitive Index: ${index.error}`);
      }

      setIndexData(index);
      setImpactData(impact);

      // Add to history only if we have a valid score
      if (index.score !== undefined && !index.error) {
        setHistory((prev) => [
          ...prev.slice(-29), // Keep last 30 data points
          { timestamp: new Date(), score: index.score },
        ]);
      }
    } catch (e) {
      const errorMsg = e.message || "Failed to load competitive index data";
      setError(errorMsg);
      console.error("Competitive index load error:", e);
      toast.error(`Failed to load competitive index: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !indexData) {
    return <SkeletonLoader />;
  }

  const indexScore = indexData?.score ?? 50;
  const components = indexData?.components ?? {
    trends: 50,
    stock: 50,
    news: 50,
  };

  // Show warning if using fallback values (all exactly 50.0)
  const isUsingFallback =
    indexData?.error ||
    !indexData ||
    (indexScore === 50 &&
      components.trends === 50 &&
      components.stock === 50 &&
      components.news === 50 &&
      !indexData.competitor_insights?.length);

  // Line chart data for index over time
  const lineChartData = {
    labels: history.map((h) =>
      new Date(h.timestamp).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    ),
    datasets: [
      {
        label: "Competitive Index",
        data: history.map((h) => h.score),
        borderColor: "#19D57A",
        backgroundColor: "rgba(25, 213, 122, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Radar chart data for components
  const radarChartData = {
    labels: ["Trends", "Stock", "News"],
    datasets: [
      {
        label: "Component Scores",
        data: [components.trends, components.stock, components.news],
        backgroundColor: "rgba(25, 213, 122, 0.2)",
        borderColor: "#19D57A",
        borderWidth: 2,
        pointBackgroundColor: "#19D57A",
        pointBorderColor: "#0B1210",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(18, 26, 24, 0.9)",
        titleColor: "#19D57A",
        bodyColor: "#f8f5f2",
        borderColor: "rgba(25, 213, 122, 0.3)",
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: { color: "rgba(255, 255, 255, 0.05)" },
        ticks: { color: "#8892b0" },
      },
      x: {
        grid: { color: "rgba(255, 255, 255, 0.05)" },
        ticks: { color: "#8892b0" },
      },
    },
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(18, 26, 24, 0.9)",
        titleColor: "#19D57A",
        bodyColor: "#f8f5f2",
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        grid: { color: "rgba(255, 255, 255, 0.1)" },
        ticks: { color: "#8892b0", stepSize: 20 },
        pointLabels: { color: "#8892b0" },
      },
    },
  };

  const getScoreColor = (score) => {
    if (score >= 70) return "#19D57A"; // Green
    if (score >= 40) return "#2E7CF6"; // Blue
    return "#fbbf24"; // Yellow/Orange
  };

  return (
    <div style={{ marginBottom: "32px" }}>
      <div className="space-y-6" style={{ paddingBottom: "24px" }}>
        <FadeSlideIn>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2
                className="text-3xl font-bold text-white font-display"
                style={{ letterSpacing: "0.02em" }}
              >
                Market AI Index
              </h2>
              <p className="mt-1" style={{ color: "#8892b0" }}>
                Competitive intelligence powered by Google Trends, stock
                movements, and news sentiment analysis.
              </p>
            </div>
            <HoverPulse>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={loadData}
                className="px-6 py-2 font-semibold rounded shadow-lg neon-outline"
                style={{
                  background: "linear-gradient(135deg, #19D57A, #2E7CF6)",
                  color: "#0B1210",
                }}
              >
                Refresh Index
              </motion.button>
            </HoverPulse>
          </div>
        </FadeSlideIn>

        {(error || isUsingFallback) && (
          <div
            className="glass-card p-4 border border-yellow-400/30 bg-yellow-500/10"
            style={{ padding: "24px" }}
          >
            <p className="text-yellow-400 text-sm font-semibold mb-2">
              ⚠️{" "}
              {error
                ? `Warning: ${error}`
                : "Using fallback values - APIs may be rate-limited"}
            </p>
            <p className="text-yellow-300/80 text-xs">
              {error
                ? "The system is using fallback values. Real-time data may be unavailable due to API rate limits or network issues. Try refreshing in a few moments."
                : indexData?.data_sources_used
                ? `Using ${indexData.data_sources_used} data source(s): ${
                    indexData.api_status?.trends ? "Google Trends" : ""
                  } ${indexData.api_status?.stock ? "Stock Data" : ""} ${
                    indexData.api_status?.news ? "News API" : ""
                  }. The index is calculated from available sources.`
                : "Some APIs may be temporarily unavailable. The system will use Google Trends and Stock Data if News API fails. Try refreshing in a few moments."}
            </p>
            {indexData?.api_status && (
              <div className="mt-3 text-xs">
                <p className="text-slate-400 mb-1">API Status:</p>
                <div className="flex gap-4">
                  <span
                    className={
                      indexData.api_status.trends
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    Trends: {indexData.api_status.trends ? "✓" : "✗"}
                  </span>
                  <span
                    className={
                      indexData.api_status.stock
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    Stock: {indexData.api_status.stock ? "✓" : "✗"}
                  </span>
                  <span
                    className={
                      indexData.api_status.news
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    News: {indexData.api_status.news ? "✓" : "✗"}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* KPI Cards */}
        <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StaggerItem>
            <HoverPulse>
              <div
                className="glass-card glow-border"
                style={{ padding: "24px" }}
              >
                <h3 className="text-sm font-semibold text-white font-display mb-2">
                  Competitive Index
                </h3>
                <AnimatedCounter
                  value={indexScore}
                  duration={2}
                  decimals={1}
                  suffix=""
                  className="text-3xl font-bold font-display"
                  style={{ color: getScoreColor(indexScore) }}
                />
                <p className="text-xs mt-2" style={{ color: "#8892b0" }}>
                  Market Intelligence Score
                </p>
              </div>
            </HoverPulse>
          </StaggerItem>

          <StaggerItem>
            <HoverPulse>
              <div
                className="glass-card glow-border"
                style={{ padding: "24px" }}
              >
                <h3 className="text-sm font-semibold text-white font-display mb-2">
                  Trends Impact
                </h3>
                <AnimatedCounter
                  value={components.trends}
                  duration={2}
                  decimals={1}
                  suffix=""
                  className="text-2xl font-bold font-display"
                  style={{ color: "#19D57A" }}
                />
                <p className="text-xs mt-2" style={{ color: "#8892b0" }}>
                  Google Trends Score
                </p>
              </div>
            </HoverPulse>
          </StaggerItem>

          <StaggerItem>
            <HoverPulse>
              <div
                className="glass-card glow-border"
                style={{ padding: "24px" }}
              >
                <h3 className="text-sm font-semibold text-white font-display mb-2">
                  Stock Movement
                </h3>
                <AnimatedCounter
                  value={components.stock}
                  duration={2}
                  decimals={1}
                  suffix=""
                  className="text-2xl font-bold font-display"
                  style={{ color: "#2E7CF6" }}
                />
                <p className="text-xs mt-2" style={{ color: "#8892b0" }}>
                  Market Confidence
                </p>
              </div>
            </HoverPulse>
          </StaggerItem>

          <StaggerItem>
            <HoverPulse>
              <div
                className="glass-card glow-border"
                style={{ padding: "24px" }}
              >
                <h3 className="text-sm font-semibold text-white font-display mb-2">
                  News Sentiment
                </h3>
                <AnimatedCounter
                  value={components.news}
                  duration={2}
                  decimals={1}
                  suffix=""
                  className="text-2xl font-bold font-display"
                  style={{ color: "#d4af37" }}
                />
                <p className="text-xs mt-2" style={{ color: "#8892b0" }}>
                  Industry Sentiment
                </p>
              </div>
            </HoverPulse>
          </StaggerItem>
        </StaggerGroup>

        {/* Competitor Insights Section */}
        {indexData?.competitor_insights &&
          indexData.competitor_insights.length > 0 && (
            <FadeSlideIn>
              <div
                className="glass-card glow-border"
                style={{ padding: "24px" }}
              >
                <h3 className="text-lg font-semibold text-white font-display mb-4">
                  🎯 Competitor Intelligence & Market Signals
                </h3>
                <p className="text-sm text-slate-400 mb-4">
                  Real-time market insights to help you stay ahead of
                  competitors
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {indexData.competitor_insights.map((insight, idx) => (
                    <div
                      key={idx}
                      className={`bg-slate-800/50 rounded-lg p-4 border ${
                        insight.sentiment === "positive"
                          ? "border-green-500/30"
                          : "border-red-500/30"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            insight.sentiment === "positive"
                              ? "bg-green-500/20 text-green-400"
                              : "bg-red-500/20 text-red-400"
                          }`}
                        >
                          {insight.sentiment.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-400">
                          Score: {insight.score}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-white mb-2">
                        {insight.title}
                      </h4>
                      {insight.url && (
                        <a
                          href={insight.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-emerald-400 hover:text-emerald-300 underline"
                        >
                          Read more →
                        </a>
                      )}
                      {insight.date && (
                        <p className="text-xs text-slate-500 mt-2">
                          {new Date(insight.date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </FadeSlideIn>
          )}

        {/* Stock Details Section */}
        {indexData?.stock_details && indexData.stock_details.length > 0 && (
          <FadeSlideIn>
            <div className="glass-card glow-border" style={{ padding: "24px" }}>
              <h3 className="text-lg font-semibold text-white font-display mb-4">
                📈 Competitor Stock Performance
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {indexData.stock_details.map((stock, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-800/50 rounded-lg p-4 border border-slate-700"
                  >
                    <h4 className="text-sm font-semibold text-white mb-1">
                      {stock.name}
                    </h4>
                    <p className="text-xs text-slate-400 mb-2">
                      {stock.ticker}
                    </p>
                    <p className="text-sm font-semibold text-white mb-1">
                      ${stock.current_price}
                    </p>
                    <p
                      className={`text-xs font-semibold ${
                        stock.price_change_pct >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {stock.price_change_pct >= 0 ? "+" : ""}
                      {stock.price_change_pct}%
                    </p>
                    {stock.sector && (
                      <p className="text-xs text-slate-500 mt-2">
                        {stock.sector}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </FadeSlideIn>
        )}

        {/* Charts */}
        <StaggerGroup className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <StaggerItem>
            <HoverPulse>
              <div
                className="glass-card glow-border"
                style={{ padding: "24px" }}
              >
                <h3 className="text-lg font-semibold text-white font-display mb-6">
                  Index Over Time
                </h3>
                <div
                  style={{
                    width: "100%",
                    height: "auto",
                    minHeight: "300px",
                    maxHeight: "400px",
                  }}
                >
                  {history.length > 0 ? (
                    <Line data={lineChartData} options={chartOptions} />
                  ) : (
                    <div className="flex items-center justify-center h-64">
                      <p className="text-classic-slate">
                        Collecting data... Refresh to see history.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </HoverPulse>
          </StaggerItem>

          <StaggerItem>
            <HoverPulse>
              <div
                className="glass-card glow-border"
                style={{ padding: "24px" }}
              >
                <h3 className="text-lg font-semibold text-white font-display mb-6">
                  Component Analysis
                </h3>
                <div
                  style={{
                    width: "100%",
                    height: "auto",
                    minHeight: "300px",
                    maxHeight: "400px",
                  }}
                >
                  <Radar data={radarChartData} options={radarOptions} />
                </div>
              </div>
            </HoverPulse>
          </StaggerItem>
        </StaggerGroup>

        {/* Forecast Comparison */}
        {impactData && (
          <FadeSlideIn delay={0.2}>
            <HoverPulse>
              <div
                className="glass-card glow-border"
                style={{ padding: "24px" }}
              >
                <h3 className="text-lg font-semibold text-white font-display mb-6">
                  Forecast Impact Analysis
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm mb-2" style={{ color: "#8892b0" }}>
                        Base Forecast
                      </p>
                      <AnimatedCounter
                        value={impactData.base_forecast}
                        duration={2}
                        decimals={0}
                        prefix="$"
                        className="text-2xl font-bold font-display text-white"
                      />
                    </div>
                    <div>
                      <p className="text-sm mb-2" style={{ color: "#8892b0" }}>
                        Index Impact
                      </p>
                      <p
                        className="text-xl font-bold font-display"
                        style={{
                          color:
                            impactData.impact_percent >= 0
                              ? "#19D57A"
                              : "#fbbf24",
                        }}
                      >
                        {impactData.impact_percent >= 0 ? "+" : ""}
                        {impactData.impact_percent.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm mb-2" style={{ color: "#8892b0" }}>
                        Adjusted Forecast
                      </p>
                      <AnimatedCounter
                        value={impactData.adjusted_forecast}
                        duration={2}
                        decimals={0}
                        prefix="$"
                        className="text-2xl font-bold font-display"
                        style={{ color: "#19D57A" }}
                      />
                    </div>
                    <div>
                      <p className="text-sm mb-2" style={{ color: "#8892b0" }}>
                        Difference
                      </p>
                      <p
                        className="text-xl font-bold font-display"
                        style={{
                          color:
                            impactData.difference >= 0 ? "#19D57A" : "#fbbf24",
                        }}
                      >
                        {impactData.difference >= 0 ? "+" : ""}
                        {impactData.difference.toFixed(2)} (
                        {impactData.difference_percent >= 0 ? "+" : ""}
                        {impactData.difference_percent.toFixed(2)}%)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </HoverPulse>
          </FadeSlideIn>
        )}
      </div>
    </div>
  );
}

export default CompetitiveIndexSection;
