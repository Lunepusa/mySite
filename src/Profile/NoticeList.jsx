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
    <table
      style={{
        width: "96vw",
        borderCollapse: "separate",
        borderSpacing: "0 4px",
      }}
    >
      <tbody>
        {notices.map((notice) => {
          const { href, text } = extractLinkAndText(notice.message);
          const content = text || href;

          return (
            <tr
              key={notice.id}
              style={{
                background: "#111",
                outline: "1px dashed #7abdff",
                borderRadius: "8px",
              }}
            >
              <td
                style={{
                  color: "#aaa",
                  whiteSpace: "nowrap",
                  verticalAlign: "middle",
                  width: "1%",
                }}
              >
                {formatNoticeDate(notice.date)}
              </td>

              <td style={{ verticalAlign: "middle", textAlign: "left" }}>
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
              </td>

              <td
                style={{
                  width: "1%",
                  whiteSpace: "nowrap",
                  verticalAlign: "middle",
                  textAlign: "right",
                }}
              >
                <button
                  type="button"
                  className="button"
                  onClick={() => clearNotice(notice.id)}
                >
                  Clear ✕
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default NoticeList;
