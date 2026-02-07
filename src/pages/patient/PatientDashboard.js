import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";
import { appointmentsApi } from "../../api/appointments";
import { useAuth } from "../../hooks/useAuth";

function formatDateTime(value) {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "-";
  }
}

export default function PatientDashboard() {
  const { token } = useAuth();
  const [busy, setBusy] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setBusy(true);
    setError("");
    appointmentsApi
      .list({ token })
      .then((data) => {
        if (!alive) return;
        setAppointments(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err && err.message ? err.message : "Failed to load appointments");
      })
      .finally(() => {
        if (!alive) return;
        setBusy(false);
      });
    return () => {
      alive = false;
    };
  }, [token]);

  const stats = useMemo(() => {
    const lower = (s) => String(s || "").toLowerCase();
    const pending = appointments.filter((a) => lower(a.status) === "pending").length;
    const approved = appointments.filter((a) => ["approved", "scheduled"].includes(lower(a.status))).length;
    const declined = appointments.filter((a) => lower(a.status) === "declined").length;
    return { pending, approved, declined };
  }, [appointments]);

  const upcoming = useMemo(() => {
    const lower = (s) => String(s || "").toLowerCase();
    return appointments
      .slice()
      .filter((a) => ["pending", "approved", "scheduled"].includes(lower(a.status)))
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
      .slice(0, 5);
  }, [appointments]);

  return (
    <>
      <div className="card reveal">
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div className="chip">Patient</div>
              <h1 style={{ fontSize: 40, marginTop: 10 }}>Dashboard</h1>
              <p style={{ marginTop: 6 }}>Book appointments and track approval status.</p>
            </div>
            <div className="row">
              <Link className="btn btnPrimary" to="/app/patient/book">
                Book appointment
              </Link>
              <Link className="btn btnSecondary" to="/app/patient/appointments">
                View status
              </Link>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 12,
              marginTop: 16,
            }}
          >
            <div className="card" style={{ background: "rgba(255,255,255,0.55)", boxShadow: "none" }}>
              <div className="cardInner">
                <div className="label">Pending</div>
                <h2 style={{ fontSize: 30, marginTop: 6 }}>{stats.pending}</h2>
              </div>
            </div>
            <div className="card" style={{ background: "rgba(255,255,255,0.55)", boxShadow: "none" }}>
              <div className="cardInner">
                <div className="label">Approved</div>
                <h2 style={{ fontSize: 30, marginTop: 6 }}>{stats.approved}</h2>
              </div>
            </div>
            <div className="card" style={{ background: "rgba(255,255,255,0.55)", boxShadow: "none" }}>
              <div className="cardInner">
                <div className="label">Declined</div>
                <h2 style={{ fontSize: 30, marginTop: 6 }}>{stats.declined}</h2>
              </div>
            </div>
          </div>

          {busy ? (
            <div style={{ marginTop: 14 }}>
              <Spinner size={18} />
            </div>
          ) : null}
          {error ? <div className="error" style={{ marginTop: 14 }}>{error}</div> : null}
        </div>
      </div>

      <div className="card reveal" style={{ animationDelay: "120ms" }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
            <div>
              <div className="label">Upcoming</div>
              <p style={{ marginTop: 6 }}>Your next appointments (pending or approved).</p>
            </div>
            {busy ? <Spinner size={18} /> : null}
          </div>

          {!busy && !error && upcoming.length === 0 ? (
            <p>No upcoming appointments yet. Book one when you are ready.</p>
          ) : null}

          <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
            {upcoming.map((a) => (
              <div
                key={a._id}
                className="card"
                style={{ background: "rgba(255,255,255,0.55)", boxShadow: "none" }}
              >
                <div className="cardInner">
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <div>
                      <div className="label">{a.doctor && a.doctor.user ? a.doctor.user.name : "Doctor"}</div>
                      <p style={{ marginTop: 6 }}>{formatDateTime(a.scheduledAt)}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  {a.reason ? <p style={{ marginTop: 10 }}>Reason: {a.reason}</p> : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
