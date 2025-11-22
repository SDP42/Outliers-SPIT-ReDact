import React from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'

function DashboardLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const navItems = [
    { path: '/', label: 'Forecast' },
    { path: '/crm', label: 'CRM Segmentation' },
    { path: '/offers', label: 'Offers' },
    { path: '/blockchain', label: 'Blockchain Integrity' },
  ]

  const handleLogout = () => {
    localStorage.removeItem('cf_token')
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="px-4 py-4 border-b border-slate-800">
          <h1 className="text-xl font-bold text-emerald-400">ChainForecast</h1>
          <p className="text-xs text-slate-400">Sales Forecasting & CRM</p>
        </div>
        <nav className="flex-1 px-2 py-4 space-y-1">
          {navItems.map((item) => {
            const active =
              item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path)
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-500 text-slate-900'
                    : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="px-4 py-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full text-sm bg-slate-800 hover:bg-slate-700 rounded-md py-2 font-medium"
          >
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout
