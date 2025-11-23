import React, { useEffect, useState } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { fetchCrmSegments, fetchCustomerOffer } from "../../api/crm";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

function CrmSection() {
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [offer, setOffer] = useState(null);
  const [offerLoading, setOfferLoading] = useState(false);

  // Filters
  const [selectedSegment, setSelectedSegment] = useState("All");
  const [minMonetary, setMinMonetary] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchCrmSegments();
        setSegments(res);
      } catch (e) {
        setError("Failed to load CRM data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSearchOffer = async () => {
    if (!customerId.trim()) {
      setError("Please enter a Customer ID");
      return;
    }
    setOfferLoading(true);
    setOffer(null);
    setError("");
    try {
      const res = await fetchCustomerOffer(customerId.trim());
      setOffer(res);
    } catch (e) {
      const errorMsg =
        e.response?.data?.detail ||
        e.message ||
        "Customer not found or error fetching offer";
      setError(errorMsg);
      setOffer(null);
      console.error("Error fetching customer offer:", e);
    } finally {
      setOfferLoading(false);
    }
  };

  if (loading)
    return (
      <div className="h-96 flex items-center justify-center glass-card">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-classic-gold/30 border-t-classic-gold rounded-full animate-spin"></div>
          <p className="text-classic-gold animate-pulse font-medium tracking-widest uppercase text-xs">
            Loading CRM Data...
          </p>
        </div>
      </div>
    );

  // Filter Logic
  let filtered = segments;
  if (selectedSegment !== "All") {
    filtered = filtered.filter((c) => c.segment === selectedSegment);
  }
  if (minMonetary) {
    filtered = filtered.filter((c) => c.monetary >= Number(minMonetary));
  }

  // Aggregations
  const segmentCounts = {};
  segments.forEach((c) => {
    segmentCounts[c.segment] = (segmentCounts[c.segment] || 0) + 1;
  });

  const chartData = {
    labels: Object.keys(segmentCounts),
    datasets: [
      {
        label: "Customers",
        data: Object.values(segmentCounts),
        backgroundColor: "rgba(212, 175, 55, 0.6)",
        borderColor: "#d4af37",
        borderWidth: 1,
      },
    ],
  };

  const pieData = {
    labels: Object.keys(segmentCounts),
    datasets: [
      {
        data: Object.values(segmentCounts),
        backgroundColor: [
          "rgba(212, 175, 55, 0.8)",
          "rgba(136, 146, 176, 0.8)",
          "rgba(248, 245, 242, 0.8)",
          "rgba(10, 25, 47, 0.8)",
          "rgba(212, 175, 55, 0.4)",
        ],
        borderColor: "#0a192f",
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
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
        grid: { color: "rgba(255, 255, 255, 0.05)" },
        ticks: { color: "#8892b0" },
      },
      y: {
        grid: { color: "rgba(255, 255, 255, 0.05)" },
        ticks: { color: "#8892b0" },
      },
    },
  };

  // Key Metrics
  const topSpenders = [...segments]
    .sort((a, b) => b.monetary - a.monetary)
    .slice(0, 5);
  const atRisk = segments.filter(
    (c) => c.segment === "At-Risk" || c.segment === "Hibernating"
  ).length;
  const newCustomers = segments.filter(
    (c) => c.segment === "New Customers" || c.segment === "Potential Loyalist"
  ).length;

  return (
    <div style={{ marginBottom: "32px" }}>
      <div className="space-y-6" style={{ paddingBottom: "24px" }}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-white font-serif tracking-wide">
              CRM Segmentation
            </h2>
            <p className="text-classic-slate mt-1">
              Automatically surface the customers that matter most then trigger
              the right playbook.
            </p>
          </div>
          <div className="flex items-center space-x-2 bg-classic-navy/50 p-1.5 rounded-lg border border-classic-gold/20 backdrop-blur-sm w-full md:w-auto">
            <input
              type="text"
              placeholder="Enter Customer ID..."
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearchOffer()}
              className="bg-transparent border-none text-white text-sm focus:ring-0 w-full md:w-48 placeholder-classic-slate"
            />
            <button
              onClick={handleSearchOffer}
              disabled={offerLoading || !customerId}
              className="bg-classic-gold hover:bg-yellow-600 text-classic-navy px-4 py-1.5 rounded font-semibold transition-colors text-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {offerLoading ? "Loading..." : "Get Offer"}
            </button>
          </div>
        </div>

        {/* Overview Cards - Matching UI Design */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className="glass-card relative overflow-hidden group hover:border-classic-gold/40 transition-all"
            style={{ padding: "24px" }}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-classic-gold/5 rounded-full blur-2xl -mr-12 -mt-12"></div>
            <h3 className="text-lg font-bold text-white mb-2 relative z-10">
              Top Spenders
            </h3>
            <p className="text-sm text-classic-slate mb-4 relative z-10">
              Identify your highest LTV customers with advanced spending and
              engagement scores.
            </p>
            <button className="text-brand-green hover:text-green-400 font-semibold text-sm uppercase tracking-wide relative z-10 transition-colors">
              OFFER 15% VIP DISCOUNT
            </button>
          </div>
          <div
            className="glass-card relative overflow-hidden group hover:border-red-400/40 transition-all"
            style={{ padding: "24px" }}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-400/5 rounded-full blur-2xl -mr-12 -mt-12"></div>
            <h3 className="text-lg font-bold text-white mb-2 relative z-10">
              At-Risk Churn
            </h3>
            <p className="text-sm text-classic-slate mb-4 relative z-10">
              Detect subtle drops in activity and conversion to intervene before
              churn happens.
            </p>
            <button className="text-brand-green hover:text-green-400 font-semibold text-sm uppercase tracking-wide relative z-10 transition-colors">
              TRIGGER WIN-BACK CAMPAIGN
            </button>
          </div>
          <div
            className="glass-card relative overflow-hidden group hover:border-blue-400/40 transition-all"
            style={{ padding: "24px" }}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-400/5 rounded-full blur-2xl -mr-12 -mt-12"></div>
            <h3 className="text-lg font-bold text-white mb-2 relative z-10">
              New Customers
            </h3>
            <p className="text-sm text-classic-slate mb-4 relative z-10">
              Onboard new accounts with tailored journeys from first touch to
              first closed deal.
            </p>
            <button className="text-brand-green hover:text-green-400 font-semibold text-sm uppercase tracking-wide relative z-10 transition-colors">
              ACCELERATE TIME-TO-VALUE
            </button>
          </div>
        </div>

        {/* Charts & Filters */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 glass-card" style={{ padding: "24px" }}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-white font-serif">
                Segment Distribution
              </h3>
              <div className="flex gap-2">
                <select
                  value={selectedSegment}
                  onChange={(e) => setSelectedSegment(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded text-xs text-classic-slate focus:ring-classic-gold focus:border-classic-gold"
                >
                  <option value="All">All Segments</option>
                  {Object.keys(segmentCounts).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Min Spend"
                  value={minMonetary}
                  onChange={(e) => setMinMonetary(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded text-xs text-classic-slate w-24 focus:ring-classic-gold focus:border-classic-gold"
                />
              </div>
            </div>
            <div className="h-64">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>

          <div className="glass-card flex flex-col">
            <h3 className="text-lg font-semibold text-white font-serif mb-6">
              Composition
            </h3>
            <div className="flex-1 relative">
              <Pie
                data={pieData}
                options={{
                  ...chartOptions,
                  plugins: {
                    legend: {
                      display: true,
                      position: "bottom",
                      labels: { color: "#8892b0", font: { size: 10 } },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && !loading && (
          <div className="glass-card p-4 border border-red-400/30 bg-red-400/5 animate-slide-up">
            <p className="text-red-400 text-sm">{error}</p>
            {segments.length > 0 && (
              <p className="text-classic-slate text-xs mt-2">
                Tip: Try customer IDs like{" "}
                {segments
                  .slice(0, 3)
                  .map((s) => s.customer_id)
                  .join(", ")}
                ...
              </p>
            )}
          </div>
        )}

        {/* Customer Offer Section */}
        {offer && (
          <div className="glass-card p-8 animate-slide-up border border-classic-gold/40 shadow-[0_0_30px_rgba(212,175,55,0.1)]">
            <div className="flex flex-col md:flex-row justify-between items-start gap-8">
              <div className="space-y-4 flex-1">
                <div>
                  <h3 className="text-2xl font-bold text-white font-serif mb-1">
                    Personalised Offer
                  </h3>
                  <p className="text-classic-slate text-sm">
                    Generated for Customer{" "}
                    <span className="text-classic-gold font-mono">
                      #{offer.customer_id}
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 py-4 border-y border-classic-gold/10">
                  <div>
                    <p className="text-xs text-classic-slate uppercase">
                      Segment
                    </p>
                    <p className="text-white font-medium">{offer.segment}</p>
                  </div>
                  <div>
                    <p className="text-xs text-classic-slate uppercase">
                      Loyalty
                    </p>
                    <p className="text-classic-gold font-medium">
                      {offer.loyalty_label}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-classic-slate uppercase">
                      Wallet
                    </p>
                    <p
                      className="text-classic-slate font-mono text-xs truncate"
                      title={offer.loyalty_wallet}
                    >
                      {offer.loyalty_wallet}
                    </p>
                  </div>
                </div>

                <div className="bg-classic-gold/10 border border-classic-gold/20 p-4 rounded-lg">
                  <p className="text-classic-gold font-semibold text-sm mb-2">
                    {offer.offer?.offer_type || "Personalized Offer"}
                  </p>
                  <p className="text-classic-slate text-sm">
                    {offer.offer?.message || "Special offer tailored for you!"}
                  </p>
                  {offer.offer?.discount_percent && (
                    <p className="text-classic-gold font-bold text-lg mt-2">
                      {offer.offer.discount_percent}% Discount
                    </p>
                  )}
                </div>
              </div>

              <div className="w-full md:w-64 bg-gradient-to-br from-classic-gold to-yellow-600 p-6 rounded-xl shadow-lg text-classic-navy flex flex-col items-center justify-center text-center transform rotate-1 hover:rotate-0 transition-transform duration-300">
                <div className="w-12 h-12 bg-classic-navy/10 rounded-full flex items-center justify-center mb-3">
                  <span className="text-2xl">🎁</span>
                </div>
                <p className="font-bold font-serif text-lg mb-1">
                  Exclusive Reward
                </p>
                <p className="text-xs opacity-80 mb-4">Valid for 24 hours</p>
                <button className="bg-classic-navy text-classic-gold px-4 py-2 rounded text-sm font-bold w-full hover:bg-opacity-90 transition-colors">
                  Claim Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CrmSection;
