// src/Profile/NoticeBadge.jsx
import React from "react";
import { useAuth } from "src/Profile/Auth.jsx";

export function NoticeBadge() {
  const { isLoggedIn, noticeCount } = useAuth();

  if (!isLoggedIn || noticeCount <= 0) return null;

  return (
    <div style={{
        
              background: "#ff4d4f",
              borderRadius: "50%",
              verticalAlign: "top",
      aspectRatio:"1/1",
      padding:"1%",
            }}
      >
    <span
      aria-label={`${noticeCount} unread notice${noticeCount === 1 ? "" : "s"}`}
      style={{
              color: "#fff",
              fontSize: "0.6em",
    
            }}
          
      
    >
      {noticeCount > 99 ? "99+" : noticeCount}
    </span>
    </div>
  );
}

export default NoticeBadge;
