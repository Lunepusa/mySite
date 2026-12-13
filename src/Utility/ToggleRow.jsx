import React from "react";

export function ToggleRow({ active, onClick, label, style }) {
  return (
    <button
      type="button"
      className={active ? "selected" : ""}
      onClick={onClick}
      style={{ width: "90%", ...style }}
    >
      {label}
    </button>
  );
}

export default ToggleRow;