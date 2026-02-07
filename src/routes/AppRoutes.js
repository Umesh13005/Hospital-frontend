import React from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import PageShell from "../components/layout/PageShell";
import { useAuth } from "../hooks/useAuth";

import Landing from "../pages/Landing";
import Login from "../pages/Login";
import Register from "../pages/Register";

import PatientDashboard from "../pages/patient/PatientDashboard";
import BookAppointment from "../pages/patient/BookAppointment";
import AppointmentStatus from "../pages/patient/AppointmentStatus";

import DoctorDashboard from "../pages/doctor/DoctorDashboard";
import ApproveRequests from "../pages/doctor/ApproveRequests";
import WorkingHours from "../pages/doctor/WorkingHours";

import AdminDashboard from "../pages/admin/AdminDashboard";
import ManageDoctors from "../pages/admin/ManageDoctors";
import ManagePatients from "../pages/admin/ManagePatients";
import ManageAppointments from "../pages/admin/ManageAppointments";

function RoleHomeRedirect() {
  const { role } = useAuth();
  if (role === "patient") return <Navigate to="/app/patient" replace />;
  if (role === "doctor") return <Navigate to="/app/doctor" replace />;
  if (role === "admin") return <Navigate to="/app/admin" replace />;
  return <Navigate to="/" replace />;
}

function NotFound() {
  return (
    <div className="container" style={{ padding: "56px 0" }}>
      <div className="card reveal" style={{ maxWidth: 760, margin: "0 auto" }}>
        <div className="cardInner">
          <div className="chip">404</div>
          <h1 style={{ fontSize: 44, marginTop: 12 }}>That page is gone</h1>
          <p style={{ marginTop: 8 }}>Let's get you back to something useful.</p>
          <div className="row" style={{ marginTop: 14 }}>
            <Link className="btn btnPrimary" to="/">
              Go to landing
            </Link>
            <Link className="btn btnSecondary" to="/app">
              Go to dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <PageShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<RoleHomeRedirect />} />

        <Route
          path="patient"
          element={
            <ProtectedRoute roles={["patient"]}>
              <PatientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="patient/book"
          element={
            <ProtectedRoute roles={["patient"]}>
              <BookAppointment />
            </ProtectedRoute>
          }
        />
        <Route
          path="patient/appointments"
          element={
            <ProtectedRoute roles={["patient"]}>
              <AppointmentStatus />
            </ProtectedRoute>
          }
        />

        <Route
          path="doctor"
          element={
            <ProtectedRoute roles={["doctor"]}>
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor/requests"
          element={
            <ProtectedRoute roles={["doctor"]}>
              <ApproveRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor/hours"
          element={
            <ProtectedRoute roles={["doctor"]}>
              <WorkingHours />
            </ProtectedRoute>
          }
        />

        <Route
          path="admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/doctors"
          element={
            <ProtectedRoute roles={["admin"]}>
              <ManageDoctors />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/patients"
          element={
            <ProtectedRoute roles={["admin"]}>
              <ManagePatients />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/appointments"
          element={
            <ProtectedRoute roles={["admin"]}>
              <ManageAppointments />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
