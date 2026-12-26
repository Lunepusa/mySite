import React, { useState } from "react";
import { apiFetch, useAuth } from "src/Profile/Auth.jsx";
import { extractLinkAndText } from "src/Utility/ExtractLinkandText.jsx"; // match exact filename casing

const SUGGESTED_NOTICE_TYPES = [
  "admin",
  "live_available",
  "suggestion_created",
  "tag_approved",
  "tag_rejected",
  "summary_daily",
  "summary_weekly",
  "summary_monthly",
];

export function SendNoticeForm() {
  const { refreshNotices } = useAuth();
  const [userIds, setUserIds] = useState("");
  const [targetAll, setTargetAll] = useState(false);
  const [sendEmailFlag, setSendEmailFlag] = useState(true);
  const [noticeType, setNoticeType] = useState("");
  const [subject, setSubject] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [failures, setFailures] = useState([]);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    setIsError(false);
    setFailures([]);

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
          notice_type: noticeType.trim() || undefined,
          subject: subject.trim() || undefined,
          notice_date: noticeDate,
          message,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setIsError(true);
        setStatus(data.error || "Failed to send notice");
        return;
      }

      let summary = `Sent notice to ${data.notified_count} user(s).`;
      if (sendEmailFlag) {
        summary += ` Emailed ${data.emailed_count || 0} user(s).`;
        if (data.email_failed_count > 0) {
          summary += ` (${data.email_failed_count} failed)`;
        }
      }

      setStatus(summary);
      setFailures(data.email_failures || []);
      setUserIds("");
      setTargetAll(false);
      setNoticeType("");
      setSubject("");
      setDateInput("");
      setMessage("");
      await refreshNotices();
    } catch (err) {
      setIsError(true);
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  };

  const preview = extractLinkAndText(message);

  return (
    <form onSubmit={handleSubmit} style={{ width: "100%" }}>
      <label style={{ display: "block" }}>
        <input
          type="checkbox"
          checked={targetAll}
          onChange={(e) => setTargetAll(e.target.checked)}
        />
        Send to all users
      </label>

      <label style={{ display: "block" }}>
        <input
          type="checkbox"
          checked={sendEmailFlag}
          onChange={(e) => setSendEmailFlag(e.target.checked)}
        />
        Also email users who opted into this notice type
      </label>

      {sendEmailFlag && (
        <>
          <input
            type="text"
            list="notice-type-suggestions"
            value={noticeType}
            onChange={(e) => setNoticeType(e.target.value)}
            placeholder="Email notice type (optional, e.g. live_available, admin)"
            style={{ display: "block", width: "96%" }}
          />
          <datalist id="notice-type-suggestions">
            {SUGGESTED_NOTICE_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>

          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Email subject (optional)"
            style={{ display: "block", width: "96%" }}
          />
        </>
      )}

      {!targetAll && (
        <input
          type="text"
          value={userIds}
          onChange={(e) => setUserIds(e.target.value)}
          placeholder="User IDs (comma-separated, e.g. 1, 4, 12)"
          style={{ display: "block", width: "96%" }}
        />
      )}

      <input
        type="date"
        value={dateInput}
        onChange={(e) => setDateInput(e.target.value)}
        style={{ display: "block" }}
      />

      <textarea
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Message + optional /lounge#20261214 or https://... link"
        style={{ display: "block", width: "96%" }}
      />

      {message.trim() && (
        <div style={{ width: "96%" }}>
          <div>Preview:</div>
          {preview.href ? (
            <a
              href={preview.href}
              style={{
                display: "block",
                height: "auto",
                color: "inherit",
                textDecoration: "none",
              }}
            >
              <p>{preview.text || preview.href}</p>
            </a>
          ) : (
            <p>{preview.text}</p>
          )}
        </div>
      )}

      <button type="submit" className="button" disabled={busy}>
        {busy ? "Sending..." : "Send Notice"}
      </button>

      {status && (
        <span style={{ color: isError ? "red" : "#7abdff" }}>{status}</span>
      )}

      {failures.length > 0 && (
        <ul style={{ color: "red" }}>
          {failures.map((f, idx) => (
            <li key={idx}>
              User {f.user_id ?? "?"} ({f.email || "no email"}): {f.reason}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

export default SendNoticeForm;