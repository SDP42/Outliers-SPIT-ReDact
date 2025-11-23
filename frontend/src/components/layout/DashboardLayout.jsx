import React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import { motion } from "framer-motion";
import { getUserRole } from "../../auth/authUtils";
import AnalyticsGrid from "../background/AnalyticsGrid";
import FadeSlideIn from "../motion/FadeSlideIn";
import HoverPulse from "../motion/HoverPulse";

function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const role = getUserRole();

  const navItems = [
    { path: "/dashboard", label: "Forecast" },
    { path: "/dashboard/crm", label: "CRM Segmentation" },
    role === "admin" ? { path: "/dashboard/offers", label: "Offers" } : null,
    { path: "/dashboard/trends", label: "Trend Analysis" },
    { path: "/dashboard/blockchain", label: "Blockchain Integrity" },
    { path: "/dashboard/advanced-blockchain", label: "Advanced Blockchain" },
    { path: "/dashboard/chat", label: "AI Copilot" },
    { path: "/dashboard/competitive-index", label: "Market AI Index" },
  ].filter(Boolean);

  const handleLogout = () => {
    localStorage.removeItem("cf_token");
    navigate("/", { replace: true });
  };

  return (
    <div
      className="min-h-screen flex relative overflow-hidden"
      style={{ backgroundColor: "#0B1210" }}
    >
      {/* 3D Background */}
      <div className="fixed inset-0 z-0 opacity-30">
        <Canvas
          camera={{ position: [0, 0, 15], fov: 50 }}
          gl={{ alpha: true, antialias: true }}
          style={{ width: "100%", height: "100%" }}
        >
          <AnalyticsGrid />
        </Canvas>
      </div>

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{
          type: "spring",
          damping: 16,
          stiffness: 130,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="hidden lg:flex flex-col relative z-20"
        style={{
          width: "260px",
          minWidth: "260px",
          background: "rgba(18, 26, 24, 0.85)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRight: "1px solid rgba(25, 213, 122, 0.15)",
        }}
      >
        <div className="flex flex-col h-full">
          <div
            className="px-6 py-8 border-b"
            style={{ borderColor: "rgba(25, 213, 122, 0.1)" }}
          >
            <h1
              className="text-2xl font-bold font-display"
              style={{
                color: "#19D57A",
                letterSpacing: "0.02em",
                textShadow: "0 0 20px rgba(25, 213, 122, 0.3)",
              }}
            >
              CHAIN<span className="text-white">FORECAST</span>
            </h1>
            <p
              className="text-xs mt-1 tracking-widest uppercase"
              style={{ color: "#8892b0" }}
            >
              Premium Analytics
            </p>
            {role && (
              <motion.p
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-[10px] uppercase tracking-widest"
                style={{
                  background: "rgba(25, 213, 122, 0.1)",
                  border: "1px solid rgba(25, 213, 122, 0.2)",
                  color: "#19D57A",
                }}
              >
                {role} Access
              </motion.p>
            )}
          </div>
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item, index) => {
              const active =
                item.path === "/dashboard"
                  ? location.pathname === "/dashboard" ||
                    location.pathname === "/dashboard/"
                  : location.pathname === item.path ||
                    location.pathname.startsWith(item.path + "/");
              return (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link to={item.path}>
                    <motion.div
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      className={`group flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 relative overflow-hidden ${
                        active
                          ? "text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                      style={{
                        background: active
                          ? "linear-gradient(135deg, rgba(25, 213, 122, 0.15), rgba(46, 124, 246, 0.1))"
                          : "transparent",
                        border: active
                          ? "1px solid rgba(25, 213, 122, 0.3)"
                          : "1px solid transparent",
                        boxShadow: active
                          ? "0 0 15px rgba(25, 213, 122, 0.1)"
                          : "none",
                      }}
                    >
                      {/* Hover underline animation */}
                      <motion.div
                        className="absolute bottom-0 left-0 right-0 h-0.5"
                        style={{
                          background:
                            "linear-gradient(90deg, #19D57A, #2E7CF6)",
                        }}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: active ? 1 : 0 }}
                        whileHover={{ scaleX: 1 }}
                        transition={{ duration: 0.3 }}
                      />
                      <span
                        className={`w-1.5 h-1.5 rounded-full mr-3 transition-all duration-300 ${
                          active ? "scale-125" : ""
                        }`}
                        style={{
                          background: active ? "#19D57A" : "#8892b0",
                          boxShadow: active
                            ? "0 0 8px rgba(25, 213, 122, 0.6)"
                            : "none",
                        }}
                      ></span>
                      {item.label}
                    </motion.div>
                  </Link>
                </motion.div>
              );
            })}
          </nav>
          <div
            className="px-6 py-6 border-t"
            style={{ borderColor: "rgba(25, 213, 122, 0.1)" }}
          >
            <HoverPulse>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLogout}
                className="w-full text-sm rounded-lg py-3 font-medium transition-all duration-300 tracking-wide uppercase text-xs neon-outline"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "#f8f5f2",
                }}
              >
                Sign Out
              </motion.button>
            </HoverPulse>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main
        className="flex-1 relative z-10 overflow-y-auto"
        style={{ padding: "24px", minHeight: "100vh" }}
      >
        <FadeSlideIn>
          <div
            className="max-w-7xl mx-auto"
            style={{ paddingLeft: "24px", paddingRight: "24px" }}
          >
            <Outlet />
          </div>
        </FadeSlideIn>
      </main>
    </div>
  );
}

export default DashboardLayout;
