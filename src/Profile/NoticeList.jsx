import React from "react";
import { useAuth } from "src/Profile/Auth.jsx";
import { extractLinkAndText } from "src/Utility/ExtractLinkandText.jsx";

const formatNoticeDate = (unixSeconds) => {
  if (!unixSeconds) return "";
  return new Date(unixSeconds * 1000).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export function NoticeList() {
  const { isLoggedIn, notices, clearNotice } = useAuth();

  if (!isLoggedIn || notices.length === 0) return null;

  return (
    <div style={{ display: "block", width: "96vw" }}>
      {notices.map((notice) => {
        const { href, text } = extractLinkAndText(notice.message);
        const content = text || href;

        return (
          <div
            key={notice.id}
            style={{
              display: "block",
              background: "#111",
              border: "1px dashed #7abdff",
              borderRadius: "8px",
            }}
          >
            <span style={{ color: "#aaa" }}>
              {formatNoticeDate(notice.date)}:{" "}
            </span>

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
              <span>{content}</span>
            )}

            <button
              type="button"
              className="button"
              onClick={() => clearNotice(notice.id)}
              style={{
                float: "right",
                height: "auto",
                cursor: "pointer",
              }}
            >
              Clear ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default NoticeList;
