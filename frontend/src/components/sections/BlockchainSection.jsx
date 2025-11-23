import React, { useEffect, useState } from "react";
import { fetchHashes } from "../../api/hash";

function BlockchainSection() {
  const [hashes, setHashes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchHashes();
        setHashes(res);
      } catch (e) {
        setError("Failed to load blockchain data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading)
    return (
      <div className="h-96 flex items-center justify-center glass-card">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-classic-gold/30 border-t-classic-gold rounded-full animate-spin"></div>
          <p className="text-classic-gold animate-pulse font-medium tracking-widest uppercase text-xs">
            Verifying Integrity...
          </p>
        </div>
      </div>
    );
  if (error) return <p className="text-red-400">{error}</p>;

  const steps = [
    {
      id: 1,
      label: "Data Ingestion",
      status: "completed",
      description: "Streaming transactional and CRM events across your stack.",
    },
    {
      id: 2,
      label: "Forecast",
      status: "completed",
      description: "Models generate short and mid-term revenue scenarios.",
    },
    {
      id: 3,
      label: "CRM Segmentation",
      status: "completed",
      description: "Leads and accounts are clustered into actionable cohorts.",
    },
    {
      id: 4,
      label: "Hash / Merkle Root",
      status: "active",
      description: "Outputs are hashed and published to your preferred chain.",
    },
  ];

  return (
    <div style={{ marginBottom: "32px" }}>
      <div className="space-y-6" style={{ paddingBottom: "24px" }}>
        <div>
          <h2 className="text-3xl font-bold text-white font-serif tracking-wide">
            Blockchain Integrity
          </h2>
          <p className="text-classic-slate mt-1">
            Every forecast, segment, and decision is hashed and anchored
            on-chain, creating a verifiable trail from ingestion to insight.
          </p>
        </div>

        {/* Process Timeline - Matching UI Design */}
        <div
          className="glass-card overflow-x-auto relative"
          style={{
            padding: "24px",
            background:
              "linear-gradient(to bottom, rgba(10, 25, 47, 0.9), rgba(10, 25, 47, 0.95))",
          }}
        >
          <div className="flex items-start justify-between min-w-[800px] relative">
            {/* Connecting Line */}
            <div className="absolute left-0 right-0 top-6 h-0.5 bg-classic-slate/20 -z-10"></div>

            {steps.map((step, index) => (
              <div
                key={step.id}
                className="flex flex-col items-center group flex-1 relative"
              >
                {/* Circle Indicator */}
                <div
                  className={`w-4 h-4 rounded-full transition-all duration-500 z-10 mb-4 ${
                    step.status === "completed"
                      ? "bg-transparent border-2 border-classic-gold"
                      : step.status === "active"
                      ? "bg-brand-green border-2 border-brand-green shadow-[0_0_10px_rgba(0,255,157,0.5)]"
                      : "bg-transparent border-2 border-classic-slate/30"
                  }`}
                >
                  {step.status === "active" && (
                    <div className="w-full h-full rounded-full bg-brand-green animate-pulse"></div>
                  )}
                </div>

                {/* Step Card */}
                <div
                  className={`glass-card w-full transition-all duration-300 ${
                    step.status === "active"
                      ? "border-brand-green/50 bg-brand-green/5 shadow-[0_0_20px_rgba(0,255,157,0.1)]"
                      : "border-classic-gold/20"
                  }`}
                  style={{ padding: "16px" }}
                >
                  <h3
                    className={`text-sm font-bold mb-2 ${
                      step.status === "active"
                        ? "text-brand-green"
                        : "text-white"
                    }`}
                  >
                    {step.label}
                  </h3>
                  <p className="text-xs text-classic-slate leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className="glass-card relative overflow-hidden group"
            style={{ padding: "24px" }}
          >
            <div className="absolute top-0 right-0 w-40 h-40 bg-classic-gold/5 rounded-full blur-3xl -mr-20 -mt-20 transition-all duration-700 group-hover:bg-classic-gold/10"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white font-serif">
                  File Hash (SHA-256)
                </h3>
                <span className="px-2 py-1 rounded bg-green-500/10 text-green-400 text-[10px] uppercase tracking-widest border border-green-500/20">
                  Verified
                </span>
              </div>
              <p className="text-classic-slate text-sm mb-4">
                Cryptographic fingerprint of the{" "}
                <code className="text-classic-gold">
                  cleaned_transactions.csv
                </code>{" "}
                file.
              </p>
              <div className="bg-classic-navy/50 border border-classic-gold/20 rounded-lg p-4 font-mono text-xs text-classic-gold break-all shadow-inner">
                {hashes?.file_sha256}
              </div>
            </div>
          </div>

          <div
            className="glass-card relative overflow-hidden group"
            style={{ padding: "24px" }}
          >
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-classic-gold/5 rounded-full blur-3xl -ml-20 -mb-20 transition-all duration-700 group-hover:bg-classic-gold/10"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white font-serif">
                  Merkle Root
                </h3>
                <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-400 text-[10px] uppercase tracking-widest border border-blue-500/20">
                  Anchored
                </span>
              </div>
              <p className="text-classic-slate text-sm mb-4">
                Root hash of the transaction tree, enabling efficient proof of
                inclusion for any single row.
              </p>
              <div className="bg-classic-navy/50 border border-classic-gold/20 rounded-lg p-4 font-mono text-xs text-classic-gold break-all shadow-inner">
                {hashes?.merkle_root}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlockchainSection;
