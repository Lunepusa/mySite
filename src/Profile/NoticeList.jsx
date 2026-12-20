import React from "react";
import { useAuth } from "src/Profile/Auth.jsx";
import { LinkAndText } from "src/Utility/ExtractLinkandText.jsx";

const formatNoticeDate = (unixSeconds) => {
  if (!unixSeconds) return "";
  return new Date(unixSeconds * 1000).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export function NoticeList({ linkLabel = "View Details →" }) {
  const { isLoggedIn, notices, clearNotice } = useAuth();

  if (!isLoggedIn || notices.length === 0) return null;

  return (
    <div style={{ display: "block", width: "96%", maxWidth: "700px", margin: "1% auto" }}>
      {notices.map((notice) => (
        <div
          key={notice.id}
          style={{
            display: "block",
            background: "#111",
            border: "1px dashed #7abdff",
            borderRadius: "8px",
          }}
        >
          <div style={{ display: "block", marginBottom: "1%" }}>
            <span style={{ color: "#aaa", fontSize: "0.8em" }}>
              {formatNoticeDate(notice.date)}
            </span>
            <button
              type="button"
              className="button"
              onClick={() => clearNotice(notice.id)}
              style={{
                float: "right",
                padding: "2px 8px",
                fontSize: "0.8em",
                height: "auto",
                cursor: "pointer",
              }}
            >
              Clear ✕
            </button>
          </div>

          <LinkAndText raw={notice.message} linkLabel={linkLabel} />
        </div>
      ))}
    </div>
  );
}

export default NoticeList;