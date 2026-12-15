// src/Utility/extractLinkAndText.jsx
import React from "react";

export const extractLinkAndText = (raw) => {
  if (!raw) return { href: null, text: "" };
  const trimmed = raw.trim();

  if (!/\s/.test(trimmed) && (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/"))) {
    return { href: trimmed, text: "" };
  }

  const match = trimmed.match(/(https?:\/\/[^\s]+|\/[a-zA-Z0-9_-]+[^\s]*)/);
  if (match) {
    const href = match[0];
    const text = trimmed.replace(href, "").replace(/\s{2,}/g, " ").trim();
    return { href, text };
  }

  return { href: null, text: trimmed };
};

export function LinkAndText({ raw, linkLabel = "View Created Content →" }) {
  const { href, text } = extractLinkAndText(raw);
  if (!href && !text) return null;

  return (
    <>
      {text && (
        <p
          style={{
            display: "block",
            width: "96%",
            margin: "1% 0",
            padding: "1%",
            borderLeft: "2px solid #7abdff",
            color: "#ccc",
            fontSize: "0.9em",
          }}
        >
          <strong>Note:</strong> {text}
        </p>
      )}
      {href && (
        <div style={{ display: "block", marginTop: "1%" }}>
          <a
            href={href}
            className="button"
            style={{ display: "inline-block", height: "auto" }}
          >
            {linkLabel}
          </a>
        </div>
      )}
    </>
  );
}