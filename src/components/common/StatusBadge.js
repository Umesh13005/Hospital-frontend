import React from "react";

function toneForStatus(status) {
  const s = String(status || "").toLowerCase();
  if (s === "approved" || s === "scheduled" || s === "completed") return "success";
  if (s === "pending") return "warning";
  if (s === "declined" || s === "cancelled") return "danger";
  return null;
}

export default function StatusBadge({ status }) {
  const tone = toneForStatus(status);
  return (
    <span className="badge" data-tone={tone || undefined}>
      {String(status || "unknown").toUpperCase()}
    </span>
  );
}
