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
              borderRadius: "50%",
              fontSize: "0.6em",
              lineHeight: 1,
        height: "1lh",
        width:"1lh",
              verticalAlign: "top",
            }}
          
      
    >
      {noticeCount > 99 ? "99+" : noticeCount}
    </span>
  );
}

export default NoticeBadge;
