import React, { useEffect, useState } from "react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Spinner from "../../components/common/Spinner";
import { patientsApi } from "../../api/patients";
import { useAuth } from "../../hooks/useAuth";

export default function ManagePatients() {
  const { token } = useAuth();
  const [busy, setBusy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [patients, setPatients] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");

  async function load() {
    setBusy(true);
    setError("");
    try {
      const data = await patientsApi.list({ token });
      setPatients(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err && err.message ? err.message : "Failed to load patients");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  async function onCreate(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await patientsApi.create({ token, payload: { name, email, password, phone } });
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      await load();
    } catch (err) {
      setError(err && err.message ? err.message : "Failed to create patient");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="card reveal">
        <div className="cardInner">
          <div className="chip">Admin</div>
          <h1 style={{ fontSize: 40, marginTop: 10 }}>Manage patients</h1>
          <p style={{ marginTop: 6 }}>Create patient accounts and view the patient list.</p>
        </div>
      </div>

      <div className="card reveal" style={{ animationDelay: "120ms" }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="label">Create patient</div>
              <p style={{ marginTop: 6 }}>Patients can log in, book appointments, and track status.</p>
            </div>
            {busy ? <Spinner size={18} /> : null}
          </div>

          {error ? <div className="error" style={{ marginTop: 10 }}>{error}</div> : null}

          <form onSubmit={onCreate} style={{ display: "grid", gap: 12, marginTop: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Input
                label="Temp password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input label="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="row" style={{ justifyContent: "flex-end" }}>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <Spinner size={18} /> Creating...
                  </>
                ) : (
                  "Create patient"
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
              <div className="label">Patient list</div>
              <p style={{ marginTop: 6 }}>{patients.length} total.</p>
            </div>
            <Button variant="secondary" type="button" onClick={load} disabled={busy}>
              Refresh
            </Button>
          </div>

          <div style={{ overflowX: "auto", marginTop: 12 }}>
            <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse", minWidth: 720 }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid rgba(11, 16, 32, 0.12)" }}>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p._id} style={{ borderBottom: "1px solid rgba(11, 16, 32, 0.08)" }}>
                    <td>{p.user ? p.user.name : "-"}</td>
                    <td>{p.user ? p.user.email : "-"}</td>
                    <td>{p.user ? p.user.phone || "-" : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
