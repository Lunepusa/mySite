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
              width: "100%",
              background: "#111",
              border: "1px dashed #7abdff",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                display: "inline-block",
                maxWidth: "20%",
                verticalAlign: "middle",
                
                color: "#aaa",
                fontSize
                
                
              }}
            >
              {formatNoticeDate(notice.date)}
            </div>

            <div
              style={{
                display: "inline-block",
                maxWidth: "70%",
                verticalAlign: "middle",
                
                
              }}
            >
              {href ? (
                <a
                  href={href}
                  style={{
                    color: "#7abdff",
                    textDecoration: "none",
                    height: "auto",
                  }}
                >
                  {content}
                </a>
              ) : (
                <span>{content}</span>
              )}
            </div>

            <div
              style={{
                display: "inline-block",
                maxWidth: "10%",
                verticalAlign: "middle",
              
              }}
            >
              <button
                type="button"
                className="button"
                onClick={() => clearNotice(notice.id)}
              >
                X
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default NoticeList;
