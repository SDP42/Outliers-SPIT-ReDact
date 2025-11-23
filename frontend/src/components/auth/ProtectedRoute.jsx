import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getCurrentUser } from "../../auth/authUtils";

function ProtectedRoute({ children }) {
  const location = useLocation();
  const user = getCurrentUser();

  if (!user) {
    // Preserve the intended destination for redirect after login
    const from = location.pathname.startsWith("/dashboard")
      ? location.pathname
      : "/dashboard";
    return (
      <Navigate to="/login" state={{ from: { pathname: from } }} replace />
    );
  }

  return children;
}

export default ProtectedRoute;
