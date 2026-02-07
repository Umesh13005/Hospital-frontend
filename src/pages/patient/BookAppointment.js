import React, { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Spinner from "../../components/common/Spinner";
import { doctorsApi } from "../../api/doctors";
import { appointmentsApi } from "../../api/appointments";
import { useAuth } from "../../hooks/useAuth";

function weekdayLabel(day) {
  const map = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };
  return map[day] || day;
}

function hoursSummary(workingHours) {
  if (!Array.isArray(workingHours) || workingHours.length === 0) return "Hours not set yet";
  const normalized = workingHours
    .filter((w) => w && w.day && w.start && w.end)
    .slice()
    .sort((a, b) => String(a.day).localeCompare(String(b.day)));
  if (normalized.length === 0) return "Hours not set yet";
  return normalized.map((w) => `${weekdayLabel(w.day)} ${w.start}-${w.end}`).join(" | ");
}

export default function BookAppointment() {
  const { token } = useAuth();

  const [busy, setBusy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    let alive = true;
    setBusy(true);
    setError("");
    doctorsApi
      .list({ token })
      .then((data) => {
        if (!alive) return;
        setDoctors(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err && err.message ? err.message : "Failed to load doctors");
      })
      .finally(() => {
        if (!alive) return;
        setBusy(false);
      });
    return () => {
      alive = false;
    };
  }, [token]);

  const selectedDoctor = useMemo(() => doctors.find((d) => d._id === doctorId), [doctors, doctorId]);
  const doctorHoursMissing = Boolean(
    selectedDoctor && (!Array.isArray(selectedDoctor.workingHours) || selectedDoctor.workingHours.length === 0)
  );

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await appointmentsApi.create({
        token,
        payload: { doctorId, scheduledAt, reason },
      });
      setSuccess("Appointment requested. A doctor will approve or decline it.");
      setDoctorId("");
      setScheduledAt("");
      setReason("");
    } catch (err) {
      setError(err && err.message ? err.message : "Failed to create appointment");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="card reveal">
        <div className="cardInner">
          <div className="chip">Patient</div>
          <h1 style={{ fontSize: 40, marginTop: 10 }}>Book an appointment</h1>
          <p style={{ marginTop: 6 }}>
            Choose a doctor, pick a time, and submit a request. Track status from the sidebar.
          </p>
        </div>
      </div>

      <div className="card reveal" style={{ animationDelay: "120ms" }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
            <div>
              <div className="label">Request form</div>
              <p style={{ marginTop: 6 }}>Try to pick a time inside the doctor's working hours.</p>
            </div>
            {busy ? <Spinner size={18} /> : null}
          </div>

          {error ? <div className="error" style={{ marginBottom: 10 }}>{error}</div> : null}
          {success ? (
            <div
              className="card"
              style={{
                background: "rgba(22, 163, 74, 0.10)",
                borderColor: "rgba(22, 163, 74, 0.20)",
                boxShadow: "none",
                marginBottom: 10,
              }}
            >
              <div className="cardInner">
                <div className="label" style={{ color: "rgba(15, 81, 50, 0.95)" }}>
                  {success}
                </div>
              </div>
            </div>
          ) : null}

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
            <label className="field">
              <div className="label">Doctor</div>
              <select
                className="select"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
                disabled={busy || doctors.length === 0}
              >
                <option value="">Select a doctor</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {(d.user && d.user.name) ? d.user.name : "Doctor"} {d.specialty ? `(${d.specialty})` : ""}
                  </option>
                ))}
              </select>
              <div className="hint">
                {selectedDoctor
                  ? `Working hours: ${hoursSummary(selectedDoctor.workingHours)}`
                  : "Pick a doctor to see their working hours."}
              </div>
              {doctorHoursMissing ? (
                <div className="error" style={{ marginTop: 8 }}>
                  This doctor has not set working hours yet. Please pick another doctor.
                </div>
              ) : null}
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
              placeholder="e.g. fever, headache, follow-up"
            />

            <div className="row" style={{ justifyContent: "space-between", marginTop: 2 }}>
              <Button type="submit" variant="primary" disabled={submitting || busy || doctorHoursMissing}>
                {submitting ? (
                  <>
                    <Spinner size={18} /> Submitting...
                  </>
                ) : (
                  "Request appointment"
                )}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setDoctorId("");
                  setScheduledAt("");
                  setReason("");
                  setError("");
                  setSuccess("");
                }}
                disabled={submitting}
              >
                Clear
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
