import React from "react";

export const extractLinkAndText = (raw) => {
  if (!raw) return { href: null, text: "" };
  const trimmed = raw.trim();

  if (
    !/\s/.test(trimmed) &&
    (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/"))
  ) {
    return { href: trimmed, text: "" };
  }

  const match = trimmed.match(
    /(https?:\/\/[^\s]+|\/[^\s]+)/
  );

  if (match) {
    const rawHref = match[0];
    const href = rawHref.replace(/[.,!?;:)]+$/, "");
    const text = trimmed.replace(href, "").replace(/[ \t]{2,}/g, " ").trim();
    return { href, text };
  }

  return { href: null, text: trimmed };
};

export function LinkAndText({ raw }) {
  const { href, text } = extractLinkAndText(raw);
  if (!href && !text) return null;

  const content = text || href;

  return (
    <p style={{ width: "96%" }}>
      {href ? (
        <a
          href={href}
          style={{
            height: "auto",
            color: "#7abdff",
            textDecoration: "none",
          }}
        >
          {content}
        </a>
      ) : (
        content
      )}
    </p>
  );
}
