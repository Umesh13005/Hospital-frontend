import React, { useMemo } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function navLinkClass({ isActive }) {
  return `sideLink ${isActive ? "sideLinkActive" : ""}`.trim();
}

export default function Sidebar() {
  const { role } = useAuth();

  const links = useMemo(() => {
    if (role === "patient") {
      return [
        { to: "/app/patient", label: "Overview" },
        { to: "/app/patient/book", label: "Book Appointment" },
        { to: "/app/patient/appointments", label: "Appointment Status" },
      ];
    }
    if (role === "doctor") {
      return [
        { to: "/app/doctor", label: "Overview" },
        { to: "/app/doctor/requests", label: "Approve Requests" },
        { to: "/app/doctor/hours", label: "Working Hours" },
      ];
    }
    if (role === "admin") {
      return [
        { to: "/app/admin", label: "Overview" },
        { to: "/app/admin/doctors", label: "Manage Doctors" },
        { to: "/app/admin/patients", label: "Manage Patients" },
        { to: "/app/admin/appointments", label: "Manage Appointments" },
      ];
    }
    return [];
  }, [role]);

  return (
    <aside>
      <div className="card">
        <div className="cardInner">
          <div style={{ display: "grid", gap: 10 }}>
            <div className="sideTitle">Navigation</div>
            <nav className="sideNav">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} className={navLinkClass} end>
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <div className="divider" />
            <div className="hint">
              Tip: Start with <strong>Overview</strong>, then follow the flow step by step.
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
