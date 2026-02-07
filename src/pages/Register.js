import React, { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Spinner from "../components/common/Spinner";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../hooks/useAuth";

function RolePill({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn btnSecondary"
      style={{
        padding: "10px 14px",
        borderColor: active ? "rgba(14, 165, 164, 0.45)" : undefined,
        background: active
          ? "linear-gradient(135deg, rgba(14, 165, 164, 0.16) 0%, rgba(255, 122, 89, 0.10) 100%)"
          : undefined,
      }}
    >
      {children}
    </button>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { register } = useAuth();

  const initialAs = params.get("as");
  const [asRole, setAsRole] = useState(initialAs === "doctor" ? "doctor" : "patient");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const subtitle = useMemo(() => {
    return asRole === "doctor"
      ? "Create a doctor account (then set working hours)."
      : "Create a patient account (then book your first appointment).";
  }, [asRole]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register({ name, email, password, role: asRole });
      navigate("/app");
    } catch (err) {
      setError(err && err.message ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="appRoot">
      <Navbar />
      <div className="container" style={{ padding: "56px 0 64px" }}>
        <div className="reveal" style={{ maxWidth: 980, margin: "0 auto" }}>
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 14 }}>
            <div>
              <div className="chip" style={{ marginBottom: 10 }}>
                PulseCare - Create Account
              </div>
              <h1 style={{ fontSize: 44, lineHeight: 1.05, marginBottom: 8 }}>Get started</h1>
              <p>{subtitle}</p>
            </div>
            <div className="row">
              <RolePill active={asRole === "patient"} onClick={() => setAsRole("patient")}>
                Patient
              </RolePill>
              <RolePill active={asRole === "doctor"} onClick={() => setAsRole("doctor")}>
                Doctor
              </RolePill>
            </div>
          </div>

          <div className="card">
            <div className="cardInner">
              <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
                <Input
                  label="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  required
                />
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@hospital.com"
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="********"
                  required
                />

                {error ? <div className="error">{error}</div> : null}

                <div className="row" style={{ justifyContent: "space-between", marginTop: 2 }}>
                  <Button type="submit" variant="primary" disabled={busy}>
                    {busy ? (
                      <>
                        <Spinner size={18} /> Creating...
                      </>
                    ) : (
                      "Create account"
                    )}
                  </Button>

                  <Link className="hint" to={`/login?as=${asRole}`}>
                    I already have an account
                  </Link>
                </div>
              </form>
            </div>
          </div>

          <div className="hint" style={{ marginTop: 14 }}>
            Admin accounts are created from the login screen using "First-time admin setup".
          </div>
        </div>
      </div>
    </div>
  );
}
