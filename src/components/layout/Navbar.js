import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../common/Button";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const navigate = useNavigate();
  const { role, isAuthed, logout } = useAuth();
  const homeHref = isAuthed ? "/app" : "/";

  return (
    <header className="topNav">
      <div className="container topNavInner">
        <Link to={homeHref} className="brand">
          <span className="brandMark" aria-hidden="true" />
          <span className="brandText">PulseCare</span>
        </Link>

        <div className="topNavRight">
          {role ? <span className="chip">Signed in as {role}</span> : null}
          {isAuthed ? (
            <Button
              variant="secondary"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Logout
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => navigate("/login")}>
              Login
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
