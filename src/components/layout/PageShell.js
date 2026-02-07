import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export default function PageShell() {
  return (
    <div className="appRoot">
      <Navbar />
      <div className="container shell">
        <Sidebar />
        <main className="shellMain">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
