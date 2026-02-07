import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../hooks/useAuth";

function RoleCard({ title, desc, to, tone, delayMs }) {
  const glow =
    tone === "patient"
      ? "radial-gradient(420px 200px at 25% 20%, rgba(56, 189, 248, 0.22), transparent 55%)"
      : tone === "doctor"
        ? "radial-gradient(420px 200px at 25% 20%, rgba(14, 165, 164, 0.24), transparent 55%)"
        : "radial-gradient(420px 200px at 25% 20%, rgba(255, 122, 89, 0.22), transparent 55%)";

  return (
    <Link
      to={to}
      className="card reveal"
      style={{
        textDecoration: "none",
        display: "block",
        overflow: "hidden",
        position: "relative",
        animationDelay: `${delayMs}ms`,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: -1,
          background: glow,
        }}
      />
      <div className="cardInner" style={{ position: "relative" }}>
        <div className="chip" style={{ marginBottom: 12 }}>
          Continue as {title}
        </div>
        <h2 style={{ fontSize: 28, marginBottom: 10 }}>{title}</h2>
        <p style={{ marginBottom: 14, color: "rgba(11, 16, 32, 0.66)" }}>{desc}</p>
        <div className="row">
          <span className="btn btnPrimary">Enter</span>
          <span className="hint">You can switch accounts later.</span>
        </div>
      </div>
    </Link>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthed } = useAuth();

  return (
    <div className="appRoot">
      <Navbar />
      <div className="container" style={{ padding: "46px 0 64px" }}>
        <div className="reveal" style={{ animationDelay: "0ms" }}>
          <div className="chip" style={{ marginBottom: 14 }}>
            Hospital Management System
          </div>
          <h1 style={{ fontSize: 54, lineHeight: 1.02, marginBottom: 14 }}>
            Calm, fast workflows
            <br /> for patients, doctors, and admins.
          </h1>
          <p style={{ fontSize: 16, maxWidth: 680, marginBottom: 18 }}>
            Pick your role to continue. We'll keep the UI focused on what you need.
          </p>

          <div className="row" style={{ marginBottom: 18 }}>
            {isAuthed ? (
              <>
                <button className="btn btnPrimary" type="button" onClick={() => navigate("/app")}>
                  Continue to dashboard
                </button>
                <button className="btn btnSecondary" type="button" onClick={() => navigate("/login")}>
                  Switch account
                </button>
              </>
            ) : (
              <>
                <button className="btn btnPrimary" type="button" onClick={() => navigate("/login")}>
                  Sign in
                </button>
                <button className="btn btnSecondary" type="button" onClick={() => navigate("/register")}>
                  Create account
                </button>
              </>
            )}
          </div>
        </div>

        <div style={{ marginTop: 22 }}>
          <div className="divider" />
          <p className="hint" style={{ margin: "14px 0 12px" }}>
            Choose a role (separate dashboards + permissions)
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 16,
            }}
          >
            <RoleCard
              title="Patient"
              desc="Book appointments, track status, and manage your visits."
              to="/login?as=patient"
              tone="patient"
              delayMs={80}
            />
            <RoleCard
              title="Doctor"
              desc="Approve requests, manage working hours, and view your schedule."
              to="/login?as=doctor"
              tone="doctor"
              delayMs={140}
            />
            <RoleCard
              title="Admin"
              desc="Create users, manage doctors and patients, and oversee appointments."
              to="/login?as=admin"
              tone="admin"
              delayMs={200}
            />
          </div>
        </div>

        <div className="reveal" style={{ marginTop: 24, animationDelay: "260ms" }}>
          <div className="card">
            <div className="cardInner">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <div className="label">New here?</div>
                  <p style={{ marginTop: 6 }}>
                    Patients and doctors can create accounts. Admins are created once via the login setup.
                  </p>
                </div>
                <button className="btn btnSecondary" type="button" onClick={() => navigate("/register")}>
                  Create account
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
