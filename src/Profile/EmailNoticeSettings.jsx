import React, { useState, useEffect } from "react";
import { useAuth, apiFetch } from "src/Profile/Auth.jsx";

function getEmailFromPairs(savedPairs) {
  if (!Array.isArray(savedPairs)) return "";
  const entry = savedPairs.find(
    (p) =>
      p &&
      typeof p.platform === "string" &&
      p.platform.trim().toLowerCase() === "email"
  );
  return entry?.username || "";
}

function parseTokens(csv) {
  return new Set(
    String(csv || "")
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
  );
}

const SUMMARY_OPTIONS = [
  { value: "", label: "Off" },
  { value: "summary_daily", label: "Daily" },
  { value: "summary_weekly", label: "Weekly" },
  { value: "summary_monthly", label: "Monthly" },
];

export function EmailNoticeSettings() {
  const { user, savedPairs, updateUserFields, isAdmin } = useAuth();
  const [email, setEmail] = useState("");
  const [admin, setAdmin] = useState(false);
  const [summaryFreq, setSummaryFreq] = useState("");
  const [suggestionCreated, setSuggestionCreated] = useState(false);
  const [tagApproved, setTagApproved] = useState(false);
  const [tagRejected, setTagRejected] = useState(false);
  const [newPosts, setNewPosts] = useState(false);
  const [liveAvailable, setLiveAvailable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);

  const canSeeAdmin = Boolean(
    isAdmin || user?.is_admin || user?.username?.toLowerCase() === "lunepusa"
  );

  useEffect(() => {
    setEmail(getEmailFromPairs(savedPairs));
    const tokens = parseTokens(user?.email_notices);
    if (tokens.has("summary_daily")) setSummaryFreq("summary_daily");
    else if (tokens.has("summary_weekly")) setSummaryFreq("summary_weekly");
    else if (tokens.has("summary_monthly")) setSummaryFreq("summary_monthly");
    else setSummaryFreq("");
    setAdmin(tokens.has("admin"));
    setSuggestionCreated(tokens.has("suggestion_created"));
    setTagApproved(tokens.has("tag_approved"));
    setTagRejected(tokens.has("tag_rejected"));
    setNewPosts(tokens.has("new_posts"));
    setLiveAvailable(tokens.has("live_available"));
  }, [savedPairs, user?.email_notices]);

  const hasEmail = email.trim().length > 0;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus("");
    setIsError(false);

    const selectedTokens = [
      ...(summaryFreq ? [summaryFreq] : []),
      ...(canSeeAdmin && admin ? ["admin"] : []),
      ...(suggestionCreated ? ["suggestion_created"] : []),
      ...(tagApproved ? ["tag_approved"] : []),
      ...(tagRejected ? ["tag_rejected"] : []),
      ...(newPosts ? ["new_posts"] : []),
      ...(liveAvailable ? ["live_available"] : []),
    ];

    try {
      const res = await apiFetch("/email-prefs", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          email_notices: selectedTokens,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setIsError(true);
        setStatus(data.error || "Failed to save email settings.");
        return;
      }

      updateUserFields({
        saved_payment_pairs: data.saved_payment_pairs,
        email_notices: data.email_notices,
      });
      setStatus("Saved!");
    } catch (err) {
      setIsError(true);
      setStatus(err.message || "Failed to save email settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} style={{ display: "block" }}>
      <h3>Email Notices (All Off by Default)</h3>

      <label style={{ display: "block" }}>
        Email address (optional — leave blank to pause emails and keep your selections)
      </label>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
      />

      {!hasEmail && (
        <p style={{ color: "#aaa" }}>
          Add an email address above to receive notices. Any saved selections below stay paused until an email is entered.
        </p>
      )}

      <div style={{ opacity: hasEmail ? 1 : 0.5 }}>
        <div>
          <strong>Summary emails:</strong>
        </div>
        {SUMMARY_OPTIONS.map((opt) => (
          <label
            key={opt.label}
            style={{
              display: "inline-block",
              cursor: hasEmail ? "pointer" : "not-allowed",
            }}
          >
            <input
              type="radio"
              name="summaryFreq"
              value={opt.value}
              checked={summaryFreq === opt.value}
              disabled={!hasEmail}
              onChange={(e) => setSummaryFreq(e.target.value)}
              style={{ width: "auto" }}
            />
            {opt.label}
          </label>
        ))}
      </div>

      <div style={{ opacity: hasEmail ? 1 : 0.5,}}>
        {canSeeAdmin && (
          <div style={{display:"block"}}>
            <label style={{ cursor: hasEmail ? "pointer" : "not-allowed" }}>
              <input
                type="checkbox"
                checked={admin}
                disabled={!hasEmail}
                onChange={(e) => setAdmin(e.target.checked)}
                style={{ width: "auto" }}
              />
              Admin notices
            </label>
          </div>
        )}
        <div style={{display:"block"}}>
          <label style={{ cursor: hasEmail ? "pointer" : "not-allowed" }}>
            <input
              type="checkbox"
              checked={newPosts}
              disabled={!hasEmail}
              onChange={(e) => setNewPosts(e.target.checked)}
              style={{ width: "auto" }}
            />
            When Lune uploads new content
          </label>
        </div>

        

        <div style={{display:"block"}}>
          <label style={{ cursor: hasEmail ? "pointer" : "not-allowed" }}>
            <input
              type="checkbox"
              checked={suggestionCreated}
              disabled={!hasEmail}
              onChange={(e) => setSuggestionCreated(e.target.checked)}
              style={{ width: "auto" }}
            />
            When content I suggested or voted on is made
          </label>
        </div>

        <div style={{display:"block"}}>
          <label style={{ cursor: hasEmail ? "pointer" : "not-allowed" }}>
            <input
              type="checkbox"
              checked={tagApproved}
              disabled={!hasEmail}
              onChange={(e) => setTagApproved(e.target.checked)}
              style={{ width: "auto" }}
            />
            When my suggested tags are approved
          </label>
        </div>

        <div style={{display:"block"}}>
          <label style={{ cursor: hasEmail ? "pointer" : "not-allowed" }}>
            <input
              type="checkbox"
              checked={tagRejected}
              disabled={!hasEmail}
              onChange={(e) => setTagRejected(e.target.checked)}
              style={{ width: "auto" }}
            />
            When my suggested tags are rejected
          </label>
        </div>

        <div style={{display:"block"}}>
          <label style={{ cursor: hasEmail ? "pointer" : "not-allowed" }}>
            <input
              type="checkbox"
              checked={liveAvailable}
              disabled={!hasEmail}
              onChange={(e) => setLiveAvailable(e.target.checked)}
              style={{ width: "auto" }}
            />
            When Lune is available for live content/quick turn over customs
          </label>
        </div>
      </div>

      <button type="submit" className="button" disabled={saving}>
        {saving ? "Saving..." : "Save Email Settings"}
      </button>

      {status && (
        <span style={{ color: isError ? "#ff7a7a" : "lightgreen" }}>
          {status}
        </span>
      )}
    </form>
  );
}

export default EmailNoticeSettings;
