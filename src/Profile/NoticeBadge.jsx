// src/Profile/NoticeBadge.jsx
import React from "react";
import { useAuth } from "src/Profile/Auth.jsx";

export function NoticeBadge() {
  const { isLoggedIn, noticeCount } = useAuth();

  if (!isLoggedIn || noticeCount <= 0) return null;

  return (
    <span
      aria-label={`${noticeCount} unread notice${noticeCount === 1 ? "" : "s"}`}
      style={{
        
              background: "#ff4d4f",
              color: "#fff",
              borderRadius: "999px",
              fontSize: "0.75em",
              lineHeight: 1,
              marginLeft: "6px",
              padding: "2px 6px",
              verticalAlign: "middle",
            }}
          
      
    >
      {noticeCount > 99 ? "99+" : noticeCount}
    </span>
  );
}

export default NoticeBadge;
