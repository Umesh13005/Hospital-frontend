import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Spinner from "../../components/common/Spinner";
import { doctorsApi } from "../../api/doctors";
import { patientsApi } from "../../api/patients";
import { appointmentsApi } from "../../api/appointments";
import { useAuth } from "../../hooks/useAuth";

export default function AdminDashboard() {
  const { token } = useAuth();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    let alive = true;
    setBusy(true);
    setError("");
    Promise.all([doctorsApi.list({ token }), patientsApi.list({ token }), appointmentsApi.list({ token })])
      .then(([docData, patData, apptData]) => {
        if (!alive) return;
        setDoctors(Array.isArray(docData) ? docData : []);
        setPatients(Array.isArray(patData) ? patData : []);
        setAppointments(Array.isArray(apptData) ? apptData : []);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err && err.message ? err.message : "Failed to load admin overview");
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

  return (
    <>
      <div className="card reveal">
        <div className="cardInner">
          <div className="chip">Admin</div>
          <h1 style={{ fontSize: 40, marginTop: 10 }}>Operations overview</h1>
          <p style={{ marginTop: 6 }}>Manage doctors, patients, and appointments across the system.</p>
          {busy ? (
            <div style={{ marginTop: 12 }}>
              <Spinner size={18} />
            </div>
          ) : null}
          {error ? <div className="error" style={{ marginTop: 12 }}>{error}</div> : null}
        </div>
      </div>

      <div
        className="reveal"
        style={{
          animationDelay: "120ms",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        <div className="card">
          <div className="cardInner">
            <div className="label">Doctors</div>
            <h2 style={{ fontSize: 34, marginTop: 8 }}>{doctors.length}</h2>
            <div className="row" style={{ marginTop: 10 }}>
              <Link className="btn btnSecondary" to="/app/admin/doctors">
                Manage
              </Link>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="cardInner">
            <div className="label">Patients</div>
            <h2 style={{ fontSize: 34, marginTop: 8 }}>{patients.length}</h2>
            <div className="row" style={{ marginTop: 10 }}>
              <Link className="btn btnSecondary" to="/app/admin/patients">
                Manage
              </Link>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="cardInner">
            <div className="label">Appointments</div>
            <h2 style={{ fontSize: 34, marginTop: 8 }}>{appointments.length}</h2>
            <p style={{ marginTop: 6 }}>Pending approvals: {pendingCount}</p>
            <div className="row" style={{ marginTop: 10 }}>
              <Link className="btn btnPrimary" to="/app/admin/appointments">
                Review
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
