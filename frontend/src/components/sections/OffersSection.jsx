import React, { useEffect, useMemo, useState } from "react";
import { fetchOffers, fetchOfferReasoning } from "../../api/offers";

const SEGMENT_OFFER_OPTIONS = {
  Champions: [
    {
      title: "VIP 15% + Early Access",
      description:
        "Reward your top customers with a 15% VIP discount, early access to new collections, and invite-only events.",
    },
    {
      title: "Exclusive Bundle Offer",
      description:
        "Curate premium bundles at a small discount to increase basket size for Champions.",
    },
  ],
  "Loyal Customers": [
    {
      title: "Loyalty 10% Discount",
      description:
        "A recurring 10% loyalty discount to keep purchase frequency high.",
    },
    {
      title: "Points Multiplier Week",
      description:
        "2x or 3x loyalty points for a limited period to encourage repeat purchases.",
    },
  ],
  "Potential Loyalists": [
    {
      title: "Welcome Back + Free Shipping",
      description:
        "Free shipping plus a small discount to convert them into long-term loyal customers.",
    },
    {
      title: "Try New Categories",
      description: "Targeted cross-sell offers on adjacent product categories.",
    },
  ],
  "At-Risk": [
    {
      title: "Win-back 20% Discount",
      description:
        "Strong, time-limited discount to re-activate customers before they churn.",
    },
    {
      title: "Feedback + Incentive",
      description:
        "Ask for feedback with a coupon to understand why they stopped buying.",
    },
  ],
  Hibernating: [
    {
      title: "Reactivation 25% Discount",
      description:
        "High-impact offer to bring dormant customers back into the funnel.",
    },
    {
      title: "Dormant Clearance Sale",
      description:
        "Exclusive clearance deals to move inventory while re-engaging this base.",
    },
  ],
  "New Customers": [
    {
      title: "Welcome 15% Discount",
      description:
        "First-purchase discount with clear messaging about value and trust.",
    },
    {
      title: "Onboarding Journey",
      description:
        "Multi-step onboarding emails with educational content and small incentives.",
    },
  ],
  Others: [
    {
      title: "Standard Promotions",
      description: "Generic promotions that keep the catalogue top-of-mind.",
    },
  ],
};

function OffersSection() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [reasoning, setReasoning] = useState(null);
  const [loadingReasoning, setLoadingReasoning] = useState(false);

  const load = async () => {
    try {
      const data = await fetchOffers();
      setRows(data);
    } catch (e) {
      setError("Failed to load offers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const segmentStats = useMemo(() => {
    const stats = {};
    rows.forEach((r) => {
      if (!stats[r.segment]) {
        stats[r.segment] = {
          customers: 0,
          revenue: 0,
          recency: 0,
          frequency: 0,
          monetary: 0,
          offer_type: r.offer_type,
          offer_message: r.offer_message,
        };
      }
      stats[r.segment].customers += 1;
      stats[r.segment].revenue += r.monetary;
      stats[r.segment].recency += r.recency;
      stats[r.segment].frequency += r.frequency;
      stats[r.segment].monetary += r.monetary;
    });
    // Calculate averages
    Object.keys(stats).forEach((seg) => {
      const count = stats[seg].customers;
      if (count > 0) {
        stats[seg].recency = stats[seg].recency / count;
        stats[seg].frequency = stats[seg].frequency / count;
        stats[seg].monetary = stats[seg].monetary / count;
      }
    });
    return stats;
  }, [rows]);

  const topSegmentEntry = useMemo(() => {
    const entries = Object.entries(segmentStats);
    if (!entries.length) return null;
    return entries.sort(([, a], [, b]) => b.revenue - a.revenue)[0];
  }, [segmentStats]);

  const handleOfferClick = async (offer, segment, stat) => {
    setSelectedOffer({ segment, stats: stat, ...offer });
    setReasoning(null);
    setLoadingReasoning(true);

    try {
      const data = await fetchOfferReasoning(
        segment,
        stat.recency,
        stat.frequency,
        stat.monetary
      );
      setReasoning(data);
    } catch (e) {
      console.error("Failed to load reasoning:", e);
    } finally {
      setLoadingReasoning(false);
    }
  };

  if (loading) return <p>Loading offers...</p>;
  if (error) return <p className="text-red-400">{error}</p>;

  const handleRegenerate = () => {
    setLoading(true);
    load();
  };

  const [topSegment, topData] = topSegmentEntry || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Offer Recommendations</h2>
          <p className="text-sm text-slate-400">
            AI-inspired, rule-based offers per segment.
          </p>
        </div>
        <button
          onClick={handleRegenerate}
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-4 py-2 rounded-md text-sm font-medium"
        >
          Regenerate Offers
        </button>
      </div>

      {topSegment && (
        <div className="bg-gradient-to-r from-emerald-500 to-emerald-400 text-slate-900 rounded-xl p-5 shadow-lg">
          <h3 className="text-lg font-semibold mb-1">
            Top Segment: {topSegment}
          </h3>
          <p className="text-sm font-medium mb-2">
            Recommended Offer: {topData.offer_type}
          </p>
          <p className="text-sm">{topData.offer_message}</p>
          <p className="text-xs mt-3 opacity-80">
            Segment revenue: {topData.revenue.toFixed(2)} | Customers:{" "}
            {topData.customers}
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(segmentStats).map(([segment, stat]) => {
          const offers =
            SEGMENT_OFFER_OPTIONS[segment] || SEGMENT_OFFER_OPTIONS.Others;
          return (
            <div
              key={segment}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2"
            >
              <h3 className="text-sm font-semibold">{segment}</h3>
              <p className="text-xs text-slate-400">
                Customers: {stat.customers} · Revenue: {stat.revenue.toFixed(2)}
              </p>
              <div className="space-y-1 mt-2">
                {offers.map((offer) => (
                  <button
                    key={offer.title}
                    onClick={() => handleOfferClick(offer, segment, stat)}
                    className="w-full text-left text-xs bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-md"
                  >
                    <span className="font-medium">{offer.title}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {selectedOffer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-emerald-500/60 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
            <div>
                <h3 className="text-lg font-semibold text-emerald-400">
                  Offer Details & Reasoning
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Segment: {selectedOffer.segment}
                </p>
            </div>
            <button
                onClick={() => {
                  setSelectedOffer(null);
                  setReasoning(null);
                }}
                className="text-slate-400 hover:text-slate-200 text-xl"
              >
                ×
            </button>
          </div>

            <div className="space-y-4">
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="font-semibold text-white mb-2">
                  {selectedOffer.title}
                </p>
                <p className="text-sm text-slate-300">
                  {selectedOffer.description}
                </p>
              </div>

              {loadingReasoning ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400"></div>
                  <p className="text-sm text-slate-400 mt-2">
                    Calculating reasoning...
                  </p>
                </div>
              ) : reasoning ? (
                <div className="space-y-4">
                  <div className="bg-slate-800/30 rounded-lg p-4 border border-slate-700">
                    <h4 className="text-sm font-semibold text-emerald-400 mb-3">
                      RFM Values
                    </h4>
                    <div className="grid grid-cols-3 gap-4 text-xs">
                      <div>
                        <p className="text-slate-400">Recency</p>
                        <p className="text-white font-semibold">
                          {reasoning.rfm_values.recency.toFixed(1)} days
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Frequency</p>
                        <p className="text-white font-semibold">
                          {reasoning.rfm_values.frequency.toFixed(1)}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Monetary</p>
                        <p className="text-white font-semibold">
                          ${reasoning.rfm_values.monetary.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-emerald-500/20 to-emerald-400/20 rounded-lg p-4 border border-emerald-500/30">
                    <h4 className="text-sm font-semibold text-emerald-400 mb-2">
                      Discount Calculation
                    </h4>
                    <p className="text-xs text-slate-300 mb-3">
                      Base Discount:{" "}
                      <span className="font-semibold text-white">
                        {reasoning.base_discount}%
                      </span>
                    </p>
                    <p className="text-xs text-slate-300 mb-3">
                      Final Discount:{" "}
                      <span className="font-semibold text-emerald-400 text-lg">
                        {reasoning.final_discount}%
                      </span>
                    </p>
                    <div className="bg-slate-900/50 rounded p-3 mt-3">
                      <p className="text-xs text-slate-400 font-mono whitespace-pre-wrap">
                        {reasoning.formula}
                      </p>
                    </div>
                  </div>

                  {reasoning.adjustments &&
                    reasoning.adjustments.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-emerald-400">
                          Applied Adjustments
                        </h4>
                        {reasoning.adjustments.map((adj, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-800/30 rounded-lg p-3 border border-slate-700"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <p className="text-xs font-semibold text-white">
                                {adj.factor}
                              </p>
                              <p className="text-xs font-semibold text-emerald-400">
                                {adj.adjustment}
                              </p>
                            </div>
                            <p className="text-xs text-slate-400 mb-2">
                              {adj.reason}
                            </p>
                            <p className="text-xs text-slate-500 font-mono mb-2">
                              {adj.formula}
                            </p>
                            {adj.technical_logic && (
                              <div className="bg-slate-900/50 rounded p-2 mt-2">
                                <p className="text-xs text-slate-300 font-semibold mb-1">
                                  Technical Logic:
                                </p>
                                <p className="text-xs text-slate-400">
                                  {adj.technical_logic}
                                </p>
                              </div>
                            )}
                            {adj.math && (
                              <div className="bg-emerald-500/10 rounded p-2 mt-2 border border-emerald-500/20">
                                <p className="text-xs text-emerald-300 font-semibold mb-1">
                                  Mathematical Calculation:
                                </p>
                                <p className="text-xs text-emerald-200 font-mono">
                                  {adj.math}
                                </p>
            </div>
          )}
                          </div>
                        ))}
                      </div>
                    )}

                  {reasoning.detailed_math && (
                    <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg p-4 border border-blue-500/30">
                      <h4 className="text-sm font-semibold text-blue-400 mb-3">
                        Detailed Mathematical Breakdown
                      </h4>
                      <div className="space-y-2">
                        {reasoning.detailed_math.map((step, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-900/50 rounded p-2 border border-slate-700"
                          >
                            <p className="text-xs text-slate-300 font-mono">
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {reasoning.technical_explanation && (
                    <div className="bg-slate-800/30 rounded-lg p-4 border border-slate-700">
                      <h4 className="text-sm font-semibold text-purple-400 mb-3">
                        Technical Explanation
                      </h4>
                      <div className="space-y-2 text-xs">
                        <div>
                          <p className="text-slate-400 mb-1">RFM Analysis:</p>
                          <p className="text-slate-300 font-mono">
                            {reasoning.technical_explanation.rfm_analysis}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400 mb-1">Segment Logic:</p>
                          <p className="text-slate-300">
                            {reasoning.technical_explanation.segment_logic}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400 mb-1">
                            Discount Strategy:
                          </p>
                          <p className="text-slate-300">
                            {reasoning.technical_explanation.discount_strategy}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400 mb-1">
                            Expected Retention Impact:
                          </p>
                          <p className="text-emerald-300 font-semibold">
                            {reasoning.technical_explanation.retention_impact}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="bg-slate-800/30 rounded-lg p-4 border border-slate-700">
                    <h4 className="text-sm font-semibold text-emerald-400 mb-3">
                      Calculation Steps
                    </h4>
                    <ol className="space-y-2 text-xs text-slate-300">
                      {reasoning.calculation_steps.map((step, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="text-emerald-400 mr-2 font-semibold">
                            {idx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OffersSection;
