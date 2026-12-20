import React, { useState, useEffect, useCallback } from "react";
import { apiFetch, useAuth } from "./Auth.jsx";
import { LinkAndText } from "src/Utility/ExtractLinkAndText.jsx";

const formatNoticeDate = (unixSeconds) => {
  if (!unixSeconds) return "";
  return new Date(unixSeconds * 1000).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export function NoticeAdmin({ linkLabel = "View Details →" }) {
  const { refreshNotices } = useAuth();
  const [notices, setNotices] = useState([]);
  const [userIds, setUserIds] = useState("");
  const [targetAll, setTargetAll] = useState(false);
  const [sendEmailFlag, setSendEmailFlag] = useState(true);
  const [dateInput, setDateInput] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const res = await apiFetch("/get-notices?all=1");
      if (res.ok) {
        const data = await res.json();
        setNotices(data.notices || []);
      }
    } catch (err) {
      console.error("Failed to load notices:", err);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus("");

    try {
      const noticeDate = dateInput
        ? Math.floor(new Date(`${dateInput}T12:00:00Z`).getTime() / 1000)
        : undefined;

      const res = await apiFetch("/create-notice", {
        method: "POST",
        body: JSON.stringify({
          user_ids: userIds,
          target_all: targetAll,
          send_email: sendEmailFlag,
          notice_date: noticeDate,
          message,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus(data.error || "Failed to create notice");
        return;
      }

      let summary = `Sent notice to ${data.notified_count} user(s).`;
      if (sendEmailFlag) {
        if (data.email_error) {
          summary += ` Email error: ${data.email_error}`;
        } else {
          summary += ` Emailed ${data.emailed_count || 0} opted-in user(s).`;
          if (data.email_failed_count > 0) {
            summary += ` (${data.email_failed_count} failed)`;
          }
        }
      }

      setStatus(summary);
      setUserIds("");
      setTargetAll(false);
      setDateInput("");
      setMessage("");
      await loadAll();
      await refreshNotices();
    } catch (err) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notice for everyone?")) return;
    try {
      const res = await apiFetch("/delete-notice", {
        method: "POST",
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setNotices((prev) => prev.filter((n) => n.id !== id));
        await refreshNotices();
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div style={{ }}>
      <form
        onSubmit={handleCreate}
        style={{
          display: "block",
          border: "1px dashed #555",
          borderRadius: "8px",
          
        }}
      >
        <label style={{cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={targetAll}
            onChange={(e) => setTargetAll(e.target.checked)}
            
          />
          Send to all users
        </label>

        <label style={{ cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={sendEmailFlag}
            onChange={(e) => setSendEmailFlag(e.target.checked)}
            style={{ marginRight: "6px" }}
          />
          Also email users who opted into email notices
        </label>

        {!targetAll && (
          <input
            type="text"
            value={userIds}
            onChange={(e) => setUserIds(e.target.value)}
            placeholder="User IDs (comma-separated, e.g. 1, 4, 12)"
            style={{
              display: "block",
              border: "1px solid #555",
            }}
          />
        )}

        <input
          type="date"
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
          style={{
            border: "1px solid #555",
          }}
        />

        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message + optional /lounge#20261214 or https://... link"
          style={{
            display: "block",
            width: "96%",
            background: "#000",
            color: "#fff",
            border: "1px solid #555",
          }}
        />

        {message.trim() && (
          <div
            style={{
              display: "block",
              margin: "1% 0",
              padding: "1%",
              border: "1px dotted #444",
            }}
          >
            <div style={{ fontSize: "0.75em", color: "#888" }}>Preview:</div>
            <LinkAndText raw={message} linkLabel={linkLabel} />
          </div>
        )}

        <button type="submit" className="button" disabled={busy}>
          {busy ? "Sending..." : "Send Notice"}
        </button>

        {status && (
          <span style={{ marginLeft: "2%", color: "#7abdff", fontSize: "0.9em" }}>
            {status}
          </span>
        )}
      </form>

      {notices.length === 0 ? (
        <p style={{ color: "#aaa" }}>No notices in D1 yet.</p>
      ) : (
        notices.map((n) => {
          const remaining = n.user_ids
            ? n.user_ids.split(",").map((s) => s.trim()).filter(Boolean)
            : [];

          return (
            <div
              key={n.id}
              style={{
                display: "block",
                margin: "1% 0",
                padding: "1%",
                border: "1px dashed #555",
                borderRadius: "8px",
                background: "#111",
              }}
            >
              <div style={{ fontSize: "0.8em", color: "#aaa" }}>
                <strong>#{n.id}</strong> • {formatNoticeDate(n.date)} •{" "}
                {remaining.length > 0
                  ? `Pending (${remaining.length}): ${remaining.join(", ")}`
                  : "All cleared"}
                <button
                  type="button"
                  className="button"
                  onClick={() => handleDelete(n.id)}
                  style={{
                    float: "right",
                    color: "#ff7a7a",
                    padding: "2px 6px",
                    fontSize: "0.85em",
                    height: "auto",
                  }}
                >
                  Delete
                </button>
              </div>
              <LinkAndText raw={n.message} linkLabel={linkLabel} />
            </div>
          );
        })
      )}
    </div>
  );
}

export default NoticeAdmin;