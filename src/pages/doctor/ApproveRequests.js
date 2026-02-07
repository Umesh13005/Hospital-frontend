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

export default function ApproveRequests() {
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
      setError(err && err.message ? err.message : "Failed to load requests");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  const pending = useMemo(() => {
    return appointments
      .filter((a) => String(a.status || "").toLowerCase() === "pending")
      .slice()
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
  }, [appointments]);

  async function setStatus(id, status) {
    setUpdatingId(id);
    setError("");
    try {
      await appointmentsApi.update({ token, id, patch: { status } });
      await load();
    } catch (err) {
      setError(err && err.message ? err.message : "Failed to update appointment");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <>
      <div className="card reveal">
        <div className="cardInner">
          <div className="chip">Doctor</div>
          <h1 style={{ fontSize: 40, marginTop: 10 }}>Approve requests</h1>
          <p style={{ marginTop: 6 }}>
            Patients submit requests as <strong>pending</strong>. Approve or decline them.
          </p>
        </div>
      </div>

      <div className="card reveal" style={{ animationDelay: "120ms" }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="label">Pending requests</div>
              <p style={{ marginTop: 6 }}>Sorted by time.</p>
            </div>
            <div className="row">
              {busy ? <Spinner size={18} /> : null}
              <Button variant="secondary" type="button" onClick={load} disabled={busy}>
                Refresh
              </Button>
            </div>
          </div>

          {error ? <div className="error" style={{ marginTop: 10 }}>{error}</div> : null}
          {!busy && !error && pending.length === 0 ? <p style={{ marginTop: 12 }}>No pending requests right now.</p> : null}

          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {pending.map((a) => (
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

                  <div className="row" style={{ marginTop: 12, justifyContent: "flex-end" }}>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setStatus(a._id, "declined")}
                      disabled={updatingId === a._id}
                    >
                      {updatingId === a._id ? "Updating..." : "Decline"}
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => setStatus(a._id, "approved")}
                      disabled={updatingId === a._id}
                    >
                      {updatingId === a._id ? "Updating..." : "Approve"}
                    </Button>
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
