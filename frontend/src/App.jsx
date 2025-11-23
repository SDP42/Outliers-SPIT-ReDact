import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./components/auth/LoginPage.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import AdminRoute from "./components/auth/AdminRoute.jsx";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import ForecastSection from "./components/sections/ForecastSection.jsx";
import CrmSection from "./components/sections/CrmSection.jsx";
import OffersSection from "./components/sections/OffersSection.jsx";
import BlockchainSection from "./components/sections/BlockchainSection.jsx";
import ChatSection from "./components/sections/ChatSection.jsx";
import TrendAnalysisSection from "./components/sections/TrendAnalysisSection.jsx";
import AdvancedBlockchainSection from "./components/sections/AdvancedBlockchainSection.jsx";
import CompetitiveIndexSection from "./components/sections/CompetitiveIndexSection.jsx";

function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
          path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ForecastSection />} />
        <Route path="crm" element={<CrmSection />} />
        <Route
          path="offers"
          element={
            <AdminRoute>
              <OffersSection />
            </AdminRoute>
          }
        />
          <Route path="trends" element={<TrendAnalysisSection />} />
        <Route path="blockchain" element={<BlockchainSection />} />
          <Route
            path="advanced-blockchain"
            element={<AdvancedBlockchainSection />}
          />
        <Route path="chat" element={<ChatSection />} />
          <Route
            path="competitive-index"
            element={<CompetitiveIndexSection />}
          />
      </Route>
        {/* Catch-all: redirect to dashboard if logged in, otherwise landing page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </AnimatePresence>
  );
}

export default App;
