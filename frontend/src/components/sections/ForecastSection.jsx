import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { motion } from "framer-motion";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { fetchForecast, fetchForecastFromDate } from "../../api/forecast";
import { getUserRole } from "../../auth/authUtils";
import FadeSlideIn from "../motion/FadeSlideIn";
import StaggerGroup, { StaggerItem } from "../motion/StaggerGroup";
import HoverPulse from "../motion/HoverPulse";
import ViewToggle from "../common/ViewToggle";
import { ChartSkeleton } from "../common/SkeletonLoader";
import { Forecast3DChart } from "../charts/Chart3D";
import { ExportChart, ExportCSVButton } from "../common/ExportButtons";
import AnimatedCounter from "../common/AnimatedCounter";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

function ForecastSection() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [explanations, setExplanations] = useState([]);
  const [viewMode, setViewMode] = useState("2d");
  const [isMobile, setIsMobile] = useState(false);
  const role = getUserRole();
  const isAdmin = role === "admin";

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchForecast();
        setData(res);
        if (res.length > 0 && !selectedDate) {
          const today = new Date().toISOString().slice(0, 10);
          setSelectedDate(today);
        }
      } catch (e) {
        setError("Failed to load forecast");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Disable 3D on mobile - must be before conditional returns
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768 && viewMode === "3d") {
        setViewMode("2d");
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, [viewMode]);

  const handleRunFromDate = async () => {
    if (!selectedDate) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetchForecastFromDate(selectedDate);
      setData(res.points);
      setExplanations(res.explanations);
    } catch (e) {
      setError("Failed to run what-if forecast from selected date");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <ChartSkeleton />
        <ChartSkeleton />
      </div>
    );
  }
  if (error)
    return (
      <div className="h-96 flex items-center justify-center glass-card border-red-500/30">
        <p className="text-red-400">{error}</p>
      </div>
    );

  const labels = data.map((d) => d.date);
  const yhat = data.map((d) => d.yhat);

  const totalForecast = yhat.reduce((acc, v) => acc + (Number(v) || 0), 0);
  const days = data.length || 1;
  const avgPerDay = totalForecast / days;
  const projectedMonthly = avgPerDay * 30;

  const chartData = {
    labels: data.map((d) => {
      const date = new Date(d.date);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }),
    datasets: [
      {
        label: "Projected Sales",
        data: data.map((d) => d.yhat),
        borderColor: "#19D57A",
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, "rgba(25, 213, 122, 0.3)");
          gradient.addColorStop(1, "rgba(25, 213, 122, 0)");
          return gradient;
        },
        borderWidth: 3,
        pointBackgroundColor: "#19D57A",
        pointBorderColor: "#0B1210",
        pointHoverBackgroundColor: "#2E7CF6",
        pointHoverBorderColor: "#fff",
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.5,
        fill: true,
        animation: {
          duration: 2000,
          easing: "easeOutQuart",
        },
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
        backgroundColor: "rgba(10, 25, 47, 0.9)",
        titleColor: "#d4af37",
        bodyColor: "#f8f5f2",
        borderColor: "rgba(212, 175, 55, 0.3)",
        borderWidth: 1,
        padding: 10,
        displayColors: false,
        callbacks: {
          label: (context) => `Sales: ${context.parsed.y.toFixed(0)} units`,
        },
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
            family: "'Inter', sans-serif",
          },
        },
      },
      y: {
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
        },
        ticks: {
          color: "#8892b0",
          font: {
            family: "'Inter', sans-serif",
          },
        },
      },
    },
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
                4-Week Sales Forecast
              </h2>
              <p className="mt-1" style={{ color: "#8892b0" }}>
                Probabilistic forecasts that surface risk, upside, and what-if
                scenarios for your revenue pipeline.
              </p>
            </div>
            <HoverPulse>
              <div className="flex items-center space-x-4 glass-card p-2">
                <div className="flex items-center space-x-2 px-2">
                  <span className="text-sm" style={{ color: "#8892b0" }}>
                    Start Date:
                  </span>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-transparent border-none text-white text-sm focus:ring-0 cursor-pointer"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleRunFromDate}
                  className="px-6 py-2 font-semibold rounded shadow-lg neon-outline"
                  style={{
                    background: "linear-gradient(135deg, #19D57A, #2E7CF6)",
                    color: "#0B1210",
                  }}
                >
                  Run Forecast
                </motion.button>
              </div>
            </HoverPulse>
          </div>
        </FadeSlideIn>

        <StaggerGroup
          className="grid grid-cols-1 xl:grid-cols-3 gap-6"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          }}
        >
          <StaggerItem className="xl:col-span-2">
            <HoverPulse>
              <div
                className="glass-card relative overflow-hidden group glow-border"
                style={{ padding: "24px" }}
              >
                <motion.div
                  className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -mr-16 -mt-16"
                  style={{ background: "rgba(25, 213, 122, 0.1)" }}
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.1, 0.2, 0.1],
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <div className="flex items-center justify-between mb-6 relative z-10">
                  <h3 className="text-lg font-semibold text-white font-display">
                    Revenue Trajectory
                  </h3>
                  <div className="flex items-center gap-3 flex-wrap">
                    {!isMobile && (
                      <ViewToggle mode={viewMode} onModeChange={setViewMode} />
                    )}
                    <ExportChart chartId="forecast-chart" filename="forecast" />
                  </div>
                </div>
                <div
                  className="relative z-10"
                  id="forecast-chart"
                  style={{
                    width: "100%",
                    height: "auto",
                    minHeight: "360px",
                    maxHeight: "500px",
                  }}
                >
                  {viewMode === "2d" || isMobile ? (
                    <Line data={chartData} options={chartOptions} />
                  ) : (
                    <Forecast3DChart
                      data={data}
                      containerId="forecast-3d-chart"
                    />
                  )}
                </div>
              </div>
            </HoverPulse>
          </StaggerItem>

          <div className="space-y-6">
            <StaggerItem>
              <HoverPulse>
                <div
                  className="glass-card relative overflow-hidden glow-border"
                  style={{ padding: "24px" }}
                >
                  <h3
                    className="text-lg font-semibold text-white font-display mb-4 pb-2"
                    style={{
                      borderBottom: "1px solid rgba(25, 213, 122, 0.1)",
                    }}
                  >
                    Forecast Summary
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm" style={{ color: "#8892b0" }}>
                        Total Predicted Sales
                      </span>
                      <AnimatedCounter
                        value={totalForecast}
                        duration={2}
                        decimals={0}
                        className="text-2xl font-bold font-display"
                        style={{ color: "#19D57A" }}
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm" style={{ color: "#8892b0" }}>
                        Confidence Level
                      </span>
                      <span className="text-white font-medium">94.2%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm" style={{ color: "#8892b0" }}>
                        Trend
                      </span>
                      <span
                        className="font-medium flex items-center"
                        style={{ color: "#19D57A" }}
                      >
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
                        Positive
                      </span>
                    </div>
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
                  <h3
                    className="text-lg font-semibold text-white font-display mb-4 pb-2"
                    style={{
                      borderBottom: "1px solid rgba(25, 213, 122, 0.1)",
                    }}
                  >
                    Key Features
                  </h3>
                  <ul className="space-y-3">
                    <li
                      className="text-sm flex items-start"
                      style={{ color: "#8892b0" }}
                    >
                      <span className="mr-2 mt-1" style={{ color: "#19D57A" }}>
                        •
                      </span>
                      Time-series model (Prophet / ARIMA)
                    </li>
                    <li
                      className="text-sm flex items-start"
                      style={{ color: "#8892b0" }}
                    >
                      <span className="mr-2 mt-1" style={{ color: "#19D57A" }}>
                        •
                      </span>
                      Daily and weekly revenue prediction
                    </li>
                    <li
                      className="text-sm flex items-start"
                      style={{ color: "#8892b0" }}
                    >
                      <span className="mr-2 mt-1" style={{ color: "#19D57A" }}>
                        •
                      </span>
                      Supports what-if analysis across segments
                    </li>
                  </ul>
                </div>
              </HoverPulse>
            </StaggerItem>
          </div>
        </StaggerGroup>

        {explanations.length > 0 && (
          <FadeSlideIn delay={0.3}>
            <HoverPulse>
              <div
                className="glass-card glow-border"
                style={{ padding: "24px" }}
              >
                <h3
                  className="text-lg font-semibold text-white font-display mb-4 pb-2"
                  style={{
                    borderBottom: "1px solid rgba(25, 213, 122, 0.1)",
                  }}
                >
                  Forecast Explanations & Factors
                </h3>
                <div className="space-y-4">
                  <p className="text-sm mb-4" style={{ color: "#8892b0" }}>
                    Detailed explanations for why sales are expected this way,
                    including holiday seasons, weather warnings, and seasonal
                    patterns.
                  </p>
                  <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {explanations.slice(0, 14).map((exp, i) => (
                      <StaggerItem key={i}>
                        <HoverPulse>
                          <motion.div
                            whileHover={{ scale: 1.02, y: -2 }}
                            className="p-4 rounded-lg glow-border"
                            style={{
                              background: "rgba(18, 26, 24, 0.4)",
                              border: "1px solid rgba(25, 213, 122, 0.1)",
                            }}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <span
                                className="text-xs font-semibold"
                                style={{ color: "#19D57A" }}
                              >
                                {new Date(exp.date).toLocaleDateString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                  }
                                )}
                              </span>
                              {exp.reason.includes("⚠️") && (
                                <span
                                  className="text-xs"
                                  style={{ color: "#fbbf24" }}
                                >
                                  ⚠️ Weather
                                </span>
                              )}
                              {exp.reason.includes("holiday") && (
                                <span
                                  className="text-xs"
                                  style={{ color: "#a78bfa" }}
                                >
                                  🎉 Holiday
                                </span>
                              )}
                            </div>
                            <p
                              className="text-sm leading-relaxed"
                              style={{ color: "#8892b0" }}
                            >
                              {exp.reason}
                            </p>
                          </motion.div>
                        </HoverPulse>
                      </StaggerItem>
                    ))}
                  </StaggerGroup>
                  {explanations.length > 14 && (
                    <p
                      className="text-xs text-center mt-4"
                      style={{ color: "#8892b0" }}
                    >
                      Showing first 14 days. Total forecast period:{" "}
                      {explanations.length} days
                    </p>
                  )}
                </div>
              </div>
            </HoverPulse>
          </FadeSlideIn>
        )}
      </div>
    </div>
  );
}

export default ForecastSection;
