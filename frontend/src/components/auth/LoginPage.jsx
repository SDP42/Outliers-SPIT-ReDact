import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const DEMO_USERS = {
  admin: { password: "admin123", role: "admin" },
  analyst: { password: "analyst123", role: "analyst" },
};

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    const user = DEMO_USERS[username];
    if (!user || user.password !== password) {
      setError("Invalid credentials");
      return;
    }

    // Very simple JWT-like payload; in production use a real backend-issued JWT
    const payload = { sub: username, role: user.role };
    const token = btoa(JSON.stringify(payload));
    localStorage.setItem("cf_token", token);

    const from = location.state?.from?.pathname || "/dashboard";
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl p-8 shadow-xl">
        <h1 className="text-2xl font-semibold mb-6 text-center">
          ChainForecast Login
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Username</label>
            <input
              type="text"
              className="w-full rounded-md bg-slate-800 border border-slate-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin or analyst"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              className="w-full rounded-md bg-slate-800 border border-slate-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="admin123 or analyst123"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold py-2 rounded-md transition-colors"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
