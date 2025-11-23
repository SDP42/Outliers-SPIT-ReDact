import React, { useState } from "react";
import { motion } from "framer-motion";
import { queryCRMAssistant } from "../../api/crmAssistant";
import { toast } from "react-toastify";
import FadeSlideIn from "../motion/FadeSlideIn";
import StaggerGroup, { StaggerItem } from "../motion/StaggerGroup";
import HoverPulse from "../motion/HoverPulse";
import TypingEffect from "../common/TypingEffect";
import AIAvatar from "../common/AIAvatar";

function CRMAssistantSection() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm your CRM + Sales Management Assistant powered by Gemini AI. I'm trained on your retail dataset and can answer numerical and technical questions about sales, CRM, forecasting, and customer management. Ask me anything!",
    },
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setResponse(null);

      try {
        const data = await queryCRMAssistant(query);
        setResponse(data);
        
        // Add to chat messages
        setMessages((prev) => [
          ...prev,
          { role: "user", content: query },
          { role: "assistant", content: data.answer, isTyping: true },
        ]);
        
        setHistory([
          ...history,
          { query, response: data, timestamp: new Date() },
        ]);
        setQuery("");
        
        // Update message after typing effect
        setTimeout(() => {
          setMessages((prev) => 
            prev.map((msg, idx) => 
              idx === prev.length - 1 && msg.isTyping
                ? { ...msg, isTyping: false }
                : msg
            )
          );
        }, data.answer.length * 30);
        
        toast.success("Response generated successfully!", {
          style: {
            background: 'rgba(18, 26, 24, 0.95)',
            border: '1px solid rgba(25, 213, 122, 0.3)',
            color: '#19D57A',
          },
        });
      } catch (e) {
        const errorMsg = e.response?.data?.detail || e.message || "Failed to process query";
        setError(errorMsg);
        setMessages((prev) => [
          ...prev,
          { role: "user", content: query },
          { role: "assistant", content: "Sorry, I encountered an error. Please try again." },
        ]);
        toast.error(errorMsg, {
          style: {
            background: 'rgba(18, 26, 24, 0.95)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#ef4444',
          },
        });
      } finally {
        setLoading(false);
      }
    };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return "#19D57A";
    if (confidence >= 0.6) return "#fbbf24";
    return "#ef4444";
  };

  const getConfidenceLabel = (confidence) => {
    if (confidence >= 0.8) return "High";
    if (confidence >= 0.6) return "Medium";
    return "Low";
  };

  return (
    <div style={{ marginBottom: '32px' }}>
      <div className="space-y-6" style={{ paddingBottom: '24px' }}>
      <FadeSlideIn>
        <div>
          <h2 className="text-3xl font-bold text-white font-display" style={{ letterSpacing: '0.02em' }}>
            CRM + Sales Management Assistant <span className="accent-green">(Powered by Gemini AI)</span>
          </h2>
          <p className="mt-1" style={{ color: '#8892b0' }}>
            Integrated AI Copilot trained on retail dataset. Answers numerical and technical questions about sales, CRM, forecasting, and customer management with high accuracy.
          </p>
        </div>
      </FadeSlideIn>

      <StaggerGroup className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <StaggerItem className="xl:col-span-2">
          <div className="space-y-6">
            {/* Chat Interface */}
            <HoverPulse>
              <div className="glass-card glow-border" style={{ padding: '24px' }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white font-display">
                    💬 Conversational Interface
                  </h3>
                  <AIAvatar />
                </div>
                <div className="flex flex-col h-[400px] rounded-lg p-4 space-y-3 overflow-y-auto mb-4" style={{
                  border: '1px solid rgba(25, 213, 122, 0.15)',
                  background: 'rgba(18, 26, 24, 0.4)',
                }}>
                  {messages.map((m, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: idx * 0.05, type: 'spring', damping: 20 }}
                      className={`max-w-[85%] px-4 py-2 rounded-lg text-sm ${
                        m.role === "assistant"
                          ? "text-white"
                          : "ml-auto"
                      }`}
                      style={{
                        background: m.role === "assistant"
                          ? 'linear-gradient(135deg, rgba(25, 213, 122, 0.2), rgba(46, 124, 246, 0.15))'
                          : 'linear-gradient(135deg, #19D57A, #2E7CF6)',
                        color: m.role === "assistant" ? '#f8f5f2' : '#0B1210',
                        border: m.role === "assistant" ? '1px solid rgba(25, 213, 122, 0.3)' : 'none',
                        boxShadow: m.role === "assistant" 
                          ? '0 4px 12px rgba(25, 213, 122, 0.2)' 
                          : '0 4px 12px rgba(46, 124, 246, 0.3)',
                      }}
                    >
                      <div className="whitespace-pre-wrap">
                        {m.role === "assistant" && m.isTyping ? (
                          <TypingEffect text={m.content} speed={30} />
                        ) : (
                          m.content
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {loading && (
                    <div className="text-xs flex items-center" style={{ color: '#8892b0' }}>
                      <motion.div
                        className="w-4 h-4 rounded-full mr-2"
                        style={{
                          border: '2px solid rgba(25, 213, 122, 0.3)',
                          borderTopColor: '#19D57A',
                        }}
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      Thinking with Gemini AI...
                    </div>
                  )}
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Ask numerical or technical questions about sales, CRM, forecasting, customers..."
                      className="w-full rounded px-4 py-3 focus:ring-2 focus:outline-none transition-all"
                      style={{
                        background: 'rgba(18, 26, 24, 0.6)',
                        border: '1px solid rgba(25, 213, 122, 0.2)',
                        color: '#f8f5f2',
                        focusRingColor: '#19D57A',
                      }}
                    />
                  </div>
                  <motion.button
                    type="submit"
                    disabled={loading || !query.trim()}
                    whileHover={{ scale: loading || !query.trim() ? 1 : 1.02 }}
                    whileTap={{ scale: loading || !query.trim() ? 1 : 0.98 }}
                    className="w-full font-semibold px-6 py-3 rounded shadow-lg transition-all duration-300 neon-outline disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      background: loading || !query.trim()
                        ? 'rgba(136, 146, 176, 0.3)'
                        : 'linear-gradient(135deg, #19D57A, #2E7CF6)',
                      color: loading || !query.trim() ? '#8892b0' : '#0B1210',
                    }}
                  >
                    {loading ? "Processing with Gemini..." : "Send Message"}
                  </motion.button>
                </form>
              </div>
            </HoverPulse>
          </div>
        </StaggerItem>

        {/* Structured Response */}
        {error && (
          <StaggerItem>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-6"
              style={{ border: '1px solid rgba(239, 68, 68, 0.3)' }}
            >
              <p className="text-sm" style={{ color: '#ef4444' }}>{error}</p>
            </motion.div>
          </StaggerItem>
        )}

        {response && (
          <StaggerItem>
            <HoverPulse>
              <div className="glass-card glow-border" style={{ padding: '24px' }}>
                <h3 className="text-lg font-semibold text-white font-display mb-4 pb-2" style={{ 
                  borderBottom: '1px solid rgba(25, 213, 122, 0.1)' 
                }}>
                  📊 Structured Analysis
                </h3>
                <div className="space-y-4">
                  <div className="rounded-lg p-4 glow-border" style={{
                    background: 'rgba(18, 26, 24, 0.4)',
                    border: '1px solid rgba(25, 213, 122, 0.15)',
                  }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: '#19D57A' }}>
                      Structured Response
                    </h3>
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between items-center">
                        <span style={{ color: '#8892b0' }}>Intent:</span>
                        <span className="text-white font-semibold capitalize">
                          {response.structured_response.intent.replace("_", " ")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span style={{ color: '#8892b0' }}>Confidence:</span>
                        <span
                          className="font-semibold"
                          style={{ color: getConfidenceColor(response.structured_response.confidence) }}
                        >
                          {getConfidenceLabel(
                            response.structured_response.confidence
                          )}{" "}
                          ({response.structured_response.confidence})
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span style={{ color: '#8892b0' }}>Action:</span>
                        <span className="text-white font-semibold">
                          {response.structured_response.action.replace("_", " ")}
                        </span>
                      </div>

                    {Object.keys(response.structured_response.entities).length >
                      0 && (
                      <div className="mt-3 pt-3 border-t border-slate-700">
                        <p className="text-classic-slate mb-2">Entities:</p>
                        <div className="space-y-1">
                          {Object.entries(
                            response.structured_response.entities
                          ).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="text-classic-slate capitalize">
                                {key}:
                              </span>
                              <span className="text-white">
                                {String(value)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {Object.values(
                      response.structured_response.sales_fields
                    ).some((v) => v !== null) && (
                      <div className="mt-3 pt-3 border-t border-slate-700">
                        <p className="text-classic-slate mb-2">Sales Fields:</p>
                        <div className="space-y-1">
                          {Object.entries(
                            response.structured_response.sales_fields
                          ).map(
                            ([key, value]) =>
                              value !== null && (
                                <div key={key} className="flex justify-between">
                                  <span className="text-classic-slate capitalize">
                                    {key.replace("_", " ")}:
                                  </span>
                                  <span className="text-white">
                                    {String(value)}
                                  </span>
                                </div>
                              )
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-3 pt-3 border-t border-slate-700">
                      <p className="text-classic-slate mb-2">Rationale:</p>
                      <p className="text-white text-xs">
                        {response.structured_response.rationale}
                      </p>
                    </div>

                    <div className="mt-4 p-3 bg-slate-900/50 rounded border border-slate-700">
                      <p className="text-classic-slate text-xs mb-2 font-mono">
                        JSON Response:
                      </p>
                      <pre className="text-xs text-classic-slate overflow-x-auto">
                        {JSON.stringify(response.structured_response, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            </HoverPulse>
          </StaggerItem>
        )}

        <StaggerItem>
          <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
              Capabilities
            </h3>
            <ul className="space-y-2 text-sm text-classic-slate">
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Lead management & qualification</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Opportunity pipeline tracking</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Quotes & discount approvals</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Forecasting & quota tracking</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Demo scheduling</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Churn prediction</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Numerical calculations from dataset</span>
              </li>
              <li className="flex items-start">
                <span className="text-brand-green mr-2 mt-1">•</span>
                <span>Technical explanations of CRM processes</span>
              </li>
            </ul>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
              🤖 Powered by Gemini AI
            </h3>
            <p className="text-xs text-classic-slate mb-3">
              This assistant is trained on your retail dataset and uses Google's Gemini AI for intelligent responses.
            </p>
            <ul className="space-y-2 text-xs text-classic-slate">
              <li className="flex items-start">
                <span className="text-classic-gold mr-2 mt-1">•</span>
                <span>Trained on {history.length > 0 ? 'your' : 'the'} retail transaction data</span>
              </li>
              <li className="flex items-start">
                <span className="text-classic-gold mr-2 mt-1">•</span>
                <span>Answers numerical questions with exact calculations</span>
              </li>
              <li className="flex items-start">
                <span className="text-classic-gold mr-2 mt-1">•</span>
                <span>Provides technical explanations of CRM workflows</span>
              </li>
            </ul>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
              Principles
            </h3>
            <ul className="space-y-2 text-xs text-classic-slate">
              <li className="flex items-start">
                <span className="text-classic-gold mr-2 mt-1">✓</span>
                <span>Never guesses or hallucinates data</span>
              </li>
              <li className="flex items-start">
                <span className="text-classic-gold mr-2 mt-1">✓</span>
                <span>Always asks for clarification when uncertain</span>
              </li>
              <li className="flex items-start">
                <span className="text-classic-gold mr-2 mt-1">✓</span>
                <span>Grounded in CRM data and rules</span>
              </li>
              <li className="flex items-start">
                <span className="text-classic-gold mr-2 mt-1">✓</span>
                <span>Provides structured JSON responses</span>
              </li>
            </ul>
          </div>

          {history.length > 0 && (
            <div className="glass-card p-6 max-h-96 overflow-y-auto">
              <h3 className="text-lg font-semibold text-white font-serif mb-4 border-b border-classic-gold/10 pb-2">
                Recent Queries
              </h3>
              <div className="space-y-3">
                {history
                  .slice(-5)
                  .reverse()
                  .map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-800/50 rounded p-3 border border-slate-700"
                    >
                      <p className="text-xs text-classic-slate mb-1">
                        {item.timestamp.toLocaleTimeString()}
                      </p>
                      <p className="text-sm text-white mb-2">{item.query}</p>
                      <p className="text-xs text-classic-gold">
                        {item.response.structured_response.intent} • Confidence:{" "}
                        {item.response.structured_response.confidence}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          )}
          </div>
        </StaggerItem>
      </StaggerGroup>
      </div>
    </div>
  );
}

export default CRMAssistantSection;
