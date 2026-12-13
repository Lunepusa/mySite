import React from "react";

export function TabButton({ active, onClick, label, style }) {
  return (
    <button
      type="button"
      className={active ? "selected" : ""}
      onClick={onClick}
      style={{ width: "30%", ...style }}
    >
      {label}
    </button>
  );
}

export default TabButton;