import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";
import { appointmentsApi } from "../../api/appointments";
import { doctorsApi } from "../../api/doctors";
import { useAuth } from "../../hooks/useAuth";

function formatDateTime(value) {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "-";
  }
}

export default function DoctorDashboard() {
  const { token } = useAuth();
  const [busy, setBusy] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [doctor, setDoctor] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setBusy(true);
    setError("");
    Promise.all([appointmentsApi.list({ token }), doctorsApi.me({ token })])
      .then(([apptData, me]) => {
        if (!alive) return;
        setAppointments(Array.isArray(apptData) ? apptData : []);
        setDoctor(me || null);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err && err.message ? err.message : "Failed to load dashboard");
      })
      .finally(() => {
        if (!alive) return;
        setBusy(false);
      });

    return () => {
      alive = false;
    };
  }, [token]);

  const pendingCount = useMemo(() => {
    return appointments.filter((a) => String(a.status || "").toLowerCase() === "pending").length;
  }, [appointments]);

  const upcoming = useMemo(() => {
    const lower = (s) => String(s || "").toLowerCase();
    return appointments
      .slice()
      .filter((a) => ["approved", "scheduled"].includes(lower(a.status)))
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
      .slice(0, 6);
  }, [appointments]);

  return (
    <>
      <div className="card reveal">
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div className="chip">Doctor</div>
              <h1 style={{ fontSize: 40, marginTop: 10 }}>Dashboard</h1>
              <p style={{ marginTop: 6 }}>Approve requests and keep your working hours up to date.</p>
            </div>
            <div className="row">
              <Link className="btn btnPrimary" to="/app/doctor/requests">
                Requests ({pendingCount})
              </Link>
              <Link className="btn btnSecondary" to="/app/doctor/hours">
                Working hours
              </Link>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <div className="label">Profile</div>
            <p style={{ marginTop: 6 }}>
              {doctor && doctor.user ? doctor.user.name : "Doctor"}
              {doctor && doctor.specialty ? ` - ${doctor.specialty}` : ""}
            </p>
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
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="label">Upcoming schedule</div>
              <p style={{ marginTop: 6 }}>Approved appointments in chronological order.</p>
            </div>
            {busy ? <Spinner size={18} /> : null}
          </div>

          {!busy && !error && upcoming.length === 0 ? <p style={{ marginTop: 12 }}>No approved appointments yet.</p> : null}

          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {upcoming.map((a) => (
              <div
                key={a._id}
                className="card"
                style={{ background: "rgba(255,255,255,0.55)", boxShadow: "none" }}
              >
                <div className="cardInner">
                  <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="label">{a.patient && a.patient.user ? a.patient.user.name : "Patient"}</div>
                      <p style={{ marginTop: 6 }}>{formatDateTime(a.scheduledAt)}</p>
                      {a.reason ? <p style={{ marginTop: 8 }}>Reason: {a.reason}</p> : null}
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
