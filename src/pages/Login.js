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

export default function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { login, bootstrapAdmin } = useAuth();

  const next = params.get("next") || "/app";
  const initialAs = params.get("as");
  const [asRole, setAsRole] = useState(
    initialAs === "doctor" || initialAs === "admin" ? initialAs : "patient"
  );

  const showBootstrap = asRole === "admin";
  const [isBootstrap, setIsBootstrap] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const subtitle = useMemo(() => {
    if (asRole === "patient") return "Patient portal access.";
    if (asRole === "doctor") return "Doctor portal access.";
    return "Admin console access.";
  }, [asRole]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (showBootstrap && isBootstrap) {
        await bootstrapAdmin({ name, email, password });
      } else {
        await login({ email, password });
      }
      navigate(next);
    } catch (err) {
      setError(err && err.message ? err.message : "Login failed");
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
                PulseCare - Secure Sign-In
              </div>
              <h1 style={{ fontSize: 44, lineHeight: 1.05, marginBottom: 8 }}>Welcome back</h1>
              <p>{subtitle}</p>
            </div>
            <div className="row">
              <RolePill active={asRole === "patient"} onClick={() => setAsRole("patient")}>
                Patient
              </RolePill>
              <RolePill active={asRole === "doctor"} onClick={() => setAsRole("doctor")}>
                Doctor
              </RolePill>
              <RolePill active={asRole === "admin"} onClick={() => setAsRole("admin")}>
                Admin
              </RolePill>
            </div>
          </div>

          <div className="card">
            <div className="cardInner">
              {showBootstrap ? (
                <label className="field" style={{ marginBottom: 14 }}>
                  <div className="label">First-time admin setup</div>
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <p className="hint" style={{ margin: 0 }}>
                      Enable this only once to create the first admin account.
                    </p>
                    <input
                      type="checkbox"
                      checked={isBootstrap}
                      onChange={() => setIsBootstrap((v) => !v)}
                      style={{ width: 18, height: 18 }}
                    />
                  </div>
                </label>
              ) : null}

              <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
                {showBootstrap && isBootstrap ? (
                  <Input
                    label="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Admin name"
                    required
                  />
                ) : null}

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
                        <Spinner size={18} /> Signing in...
                      </>
                    ) : showBootstrap && isBootstrap ? (
                      "Create Admin"
                    ) : (
                      "Sign in"
                    )}
                  </Button>

                  {asRole === "admin" ? (
                    <Link className="hint" to="/">
                      Back to role selection
                    </Link>
                  ) : (
                    <Link className="hint" to={`/register?as=${asRole}`}>
                      Create an account
                    </Link>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="hint" style={{ marginTop: 14 }}>
            By signing in, you agree to the clinic's acceptable use policy.
          </div>
        </div>
      </div>
    </div>
  );
}
