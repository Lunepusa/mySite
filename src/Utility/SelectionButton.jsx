import React from "react";

export function SelectionButton({ active, onClick, label, style }) {
  return (
    <button
      type="button"
      className={active ? "selected" : ""}
      onClick={onClick}
      style={{ width: "45%", border: "1px dashed white", ...style }}
    >
      {label}
    </button>
  );
}

export default SelectionButton;