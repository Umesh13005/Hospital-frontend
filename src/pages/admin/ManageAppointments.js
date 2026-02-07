import React, { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";
import { appointmentsApi } from "../../api/appointments";
import { doctorsApi } from "../../api/doctors";
import { patientsApi } from "../../api/patients";
import { useAuth } from "../../hooks/useAuth";

function formatDateTime(value) {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "-";
  }
}

export default function ManageAppointments() {
  const { token } = useAuth();
  const [busy, setBusy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);

  const [doctorId, setDoctorId] = useState("");
  const [patientId, setPatientId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [reason, setReason] = useState("");

  async function load() {
    setBusy(true);
    setError("");
    try {
      const [apptData, docData, patData] = await Promise.all([
        appointmentsApi.list({ token }),
        doctorsApi.list({ token }),
        patientsApi.list({ token }),
      ]);
      setAppointments(Array.isArray(apptData) ? apptData : []);
      setDoctors(Array.isArray(docData) ? docData : []);
      setPatients(Array.isArray(patData) ? patData : []);
    } catch (err) {
      setError(err && err.message ? err.message : "Failed to load data");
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

  async function onCreate(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await appointmentsApi.create({
        token,
        payload: { patientId, doctorId, scheduledAt, reason },
      });
      setDoctorId("");
      setPatientId("");
      setScheduledAt("");
      setReason("");
      await load();
    } catch (err) {
      setError(err && err.message ? err.message : "Failed to create appointment");
    } finally {
      setSubmitting(false);
    }
  }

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
          <div className="chip">Admin</div>
          <h1 style={{ fontSize: 40, marginTop: 10 }}>Manage appointments</h1>
          <p style={{ marginTop: 6 }}>
            Create appointments (front desk) and review statuses across the system.
          </p>
        </div>
      </div>

      <div className="card reveal" style={{ animationDelay: "120ms" }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="label">Create appointment</div>
              <p style={{ marginTop: 6 }}>Admins can create appointments for any patient.</p>
            </div>
            {busy ? <Spinner size={18} /> : null}
          </div>

          {error ? <div className="error" style={{ marginTop: 10 }}>{error}</div> : null}

          <form onSubmit={onCreate} style={{ display: "grid", gap: 12, marginTop: 12 }}>
            <label className="field">
              <div className="label">Patient</div>
              <select
                className="select"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                required
                disabled={busy || patients.length === 0}
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.user ? p.user.name : "Patient"} ({p.user ? p.user.email : "no-email"})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <div className="label">Doctor</div>
              <select
                className="select"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
                disabled={busy || doctors.length === 0}
              >
                <option value="">Select doctor</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.user ? d.user.name : "Doctor"} {d.specialty ? `(${d.specialty})` : ""}
                  </option>
                ))}
              </select>
            </label>

            <Input
              label="Date & time"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
            />

            <Input
              label="Reason (optional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Short note"
            />

            <div className="row" style={{ justifyContent: "flex-end", marginTop: 2 }}>
              <Button type="submit" variant="primary" disabled={submitting || busy}>
                {submitting ? (
                  <>
                    <Spinner size={18} /> Creating...
                  </>
                ) : (
                  "Create appointment"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <div className="card reveal" style={{ animationDelay: "180ms" }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="label">All appointments</div>
              <p style={{ marginTop: 6 }}>{sorted.length} total.</p>
            </div>
            <Button variant="secondary" type="button" onClick={load} disabled={busy}>
              Refresh
            </Button>
          </div>

          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {sorted.map((a) => {
              const status = String(a.status || "").toLowerCase();
              const isPending = status === "pending";

              return (
                <div
                  key={a._id}
                  className="card"
                  style={{ background: "rgba(255,255,255,0.55)", boxShadow: "none" }}
                >
                  <div className="cardInner">
                    <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div className="label">
                          {(a.patient && a.patient.user ? a.patient.user.name : "Patient")} {"->"}{" "}
                          {(a.doctor && a.doctor.user ? a.doctor.user.name : "Doctor")}
                        </div>
                        <p style={{ marginTop: 6 }}>{formatDateTime(a.scheduledAt)}</p>
                        {a.reason ? <p style={{ marginTop: 8 }}>Reason: {a.reason}</p> : null}
                      </div>

                      <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
                        <StatusBadge status={a.status} />
                        <div className="row" style={{ justifyContent: "flex-end" }}>
                          {isPending ? (
                            <>
                              <Button
                                variant="secondary"
                                type="button"
                                onClick={() => setStatus(a._id, "declined")}
                                disabled={updatingId === a._id}
                              >
                                Decline
                              </Button>
                              <Button
                                variant="primary"
                                type="button"
                                onClick={() => setStatus(a._id, "approved")}
                                disabled={updatingId === a._id}
                              >
                                Approve
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                variant="ghost"
                                type="button"
                                onClick={() => setStatus(a._id, "completed")}
                                disabled={updatingId === a._id}
                              >
                                Complete
                              </Button>
                              <Button
                                variant="ghost"
                                type="button"
                                onClick={() => setStatus(a._id, "cancelled")}
                                disabled={updatingId === a._id}
                              >
                                Cancel
                              </Button>
                            </>
                          )}
                        </div>
                        {updatingId === a._id ? <div className="hint">Updating...</div> : null}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {!busy && !error && sorted.length === 0 ? <p>No appointments yet.</p> : null}
          </div>
        </div>
      </div>
    </>
  );
}
