import React from "react";

export default function Spinner({ size = 18 }) {
  return (
    <span
      aria-label="Loading"
      role="status"
      style={{
        width: size,
        height: size,
        display: "inline-block",
        borderRadius: "999px",
        border: "2px solid rgba(11, 16, 32, 0.18)",
        borderTopColor: "rgba(11, 16, 32, 0.65)",
        animation: "spin 900ms linear infinite",
      }}
    />
  );
}
