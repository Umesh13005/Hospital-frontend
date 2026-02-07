import React from "react";

export default function Input({ label, hint, error, as = "input", className = "", ...props }) {
  const Comp = as;
  const baseClass = as === "textarea" ? "textarea" : "input";

  return (
    <label className="field">
      {label ? <div className="label">{label}</div> : null}
      <Comp className={`${baseClass} ${className}`.trim()} {...props} />
      {error ? <div className="error">{error}</div> : hint ? <div className="hint">{hint}</div> : null}
    </label>
  );
}
