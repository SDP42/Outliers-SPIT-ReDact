import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout from './components/layout/DashboardLayout.jsx'
import LoginPage from './components/auth/LoginPage.jsx'
import ForecastSection from './components/sections/ForecastSection.jsx'
import CrmSection from './components/sections/CrmSection.jsx'
import OffersSection from './components/sections/OffersSection.jsx'
import BlockchainSection from './components/sections/BlockchainSection.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ForecastSection />} />
        <Route path="crm" element={<CrmSection />} />
        <Route path="offers" element={<OffersSection />} />
        <Route path="blockchain" element={<BlockchainSection />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
