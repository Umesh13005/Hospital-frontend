import React, { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button";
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

function canCancel(status) {
  const s = String(status || "").toLowerCase();
  return s === "pending" || s === "approved" || s === "scheduled";
}

export default function AppointmentStatus() {
  const { token } = useAuth();
  const [busy, setBusy] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function load() {
    setBusy(true);
    setError("");
    try {
      const data = await appointmentsApi.list({ token });
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err && err.message ? err.message : "Failed to load appointments");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  const sorted = useMemo(() => {
    return appointments.slice().sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt));
  }, [appointments]);

  async function cancelAppointment(id) {
    const ok = window.confirm("Cancel this appointment?");
    if (!ok) return;
    setUpdatingId(id);
    setError("");
    try {
      await appointmentsApi.update({ token, id, patch: { status: "cancelled" } });
      await load();
    } catch (err) {
      setError(err && err.message ? err.message : "Failed to cancel appointment");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <>
      <div className="card reveal">
        <div className="cardInner">
          <div className="chip">Patient</div>
          <h1 style={{ fontSize: 40, marginTop: 10 }}>Appointment status</h1>
          <p style={{ marginTop: 6 }}>See your requests and whether they were approved or declined.</p>
        </div>
      </div>

      <div className="card reveal" style={{ animationDelay: "120ms" }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="label">Your appointments</div>
              <p style={{ marginTop: 6 }}>Newest first.</p>
            </div>
            <div className="row">
              {busy ? <Spinner size={18} /> : null}
              <Button variant="secondary" type="button" onClick={load} disabled={busy}>
                Refresh
              </Button>
            </div>
          </div>

          {error ? <div className="error" style={{ marginTop: 10 }}>{error}</div> : null}

          {!busy && !error && sorted.length === 0 ? (
            <p style={{ marginTop: 12 }}>No appointments yet. Book one from the sidebar.</p>
          ) : null}

          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {sorted.map((a) => (
              <div
                key={a._id}
                className="card"
                style={{ background: "rgba(255,255,255,0.55)", boxShadow: "none" }}
              >
                <div className="cardInner">
                  <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="label">
                        {a.doctor && a.doctor.user ? a.doctor.user.name : "Doctor"}
                      </div>
                      <p style={{ marginTop: 6 }}>{formatDateTime(a.scheduledAt)}</p>
                      {a.reason ? <p style={{ marginTop: 8 }}>Reason: {a.reason}</p> : null}
                    </div>

                    <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
                      <StatusBadge status={a.status} />
                      {canCancel(a.status) ? (
                        <Button
                          variant="ghost"
                          type="button"
                          onClick={() => cancelAppointment(a._id)}
                          disabled={updatingId === a._id}
                        >
                          {updatingId === a._id ? "Cancelling..." : "Cancel"}
                        </Button>
                      ) : null}
                    </div>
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
