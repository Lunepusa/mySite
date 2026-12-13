import React from "react";

export function KinkPill({ active, onClick, label, disabled, style }) {
  return (
    <pill
      className={`pill ${active ? "selected" : ""} ${disabled ? "disabled" : ""}`}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={style}
    >
      {label}
    </pill>
  );
}

export default KinkPill;