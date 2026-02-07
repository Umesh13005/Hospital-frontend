import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function ProtectedRoute({ children, roles }) {
  const { ready, isAuthed, role } = useAuth();
  const location = useLocation();

  if (!ready) {
    return (
      <div className="container" style={{ padding: "54px 0" }}>
        <div className="card">
          <div className="cardInner">
            <div className="chip">Loading session...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthed) {
    const next = `${location.pathname}${location.search || ""}${location.hash || ""}`;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to="/app" replace />;
  }

  return children;
}
