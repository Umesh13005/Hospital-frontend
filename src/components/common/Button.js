import React from "react";

export default function Button({ variant = "primary", className = "", children, ...props }) {
  const variantClass =
    variant === "primary" ? "btnPrimary" :
    variant === "secondary" ? "btnSecondary" :
    variant === "ghost" ? "btnGhost" :
    variant === "danger" ? "btnDanger" :
    "btnSecondary";

  return (
    <button className={`btn ${variantClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
