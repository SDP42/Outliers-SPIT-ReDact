import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getUserRole } from "../../auth/authUtils";

function AdminRoute({ children }) {
  const location = useLocation();
  const role = getUserRole();

  if (!role) {
    const from = location.pathname.startsWith("/dashboard")
      ? location.pathname
      : "/dashboard";
    return (
      <Navigate to="/login" state={{ from: { pathname: from } }} replace />
    );
  }

  if (role !== "admin") {
    return (
      <div className="text-sm text-red-400">
        You do not have permission to view this section. Please log in as an
        admin.
      </div>
    );
  }

  return children;
}

export default AdminRoute;
