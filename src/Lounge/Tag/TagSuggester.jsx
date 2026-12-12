import React, { useState } from "react";
import { useAuth, apiFetch } from "../../Profile/Auth.jsx";
import { TagSelect } from "./tags.jsx";

const getOrCreateGuestId = () => {
  let id = localStorage.getItem("lp_guest_id");
  if (!id) {
    id = "guest_" + Math.random().toString(36).slice(2, 11);
    localStorage.setItem("lp_guest_id", id);
  }
  return id;
};

export const TagSuggester = ({ objectKey }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const handleSaveSuggestions = async (tagsString) => {
    const tags = (tagsString || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (tags.length === 0 || submitting) return;

    setSubmitting(true);
    setFeedback("");

    try {
      const res = await apiFetch("/suggest-tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          object_key: objectKey,
          tags,
          guest_id: user ? null : getOrCreateGuestId(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit");

      setFeedback(data.message || `Sent ${data.added} tag(s) for review! Thank you!`);
      setTimeout(() => {
        setFeedback("");
        setOpen(false);
      }, 2000);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <div style={{ marginTop: "6px", borderTop: "1px dashed #444", paddingTop: "4px" }}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
          style={{
            background: "transparent",
            color: "#7abdff",
            border: "1px dashed #7abdff",
            borderRadius: "6px",
            padding: "2px 6px",
            fontSize: "0.75rem",
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          + Suggest tags
        </button>
        Get $0.05 added to your wallet for each tag I approve!
      </div>
    );
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        marginTop: "6px",
        borderTop: "1px dashed #444",
        paddingTop: "6px",
        color: "#fff",
      }}
    >
      {!user && (
        <p style={{ fontSize: "0.75rem", color: "#ccc", margin: "0 0 4px 0" }}>
          Suggesting as guest (<a href="/Profile" style={{ color: "#7abdff" }}>log in</a> to earn wallet credit!)
        </p>
      )}

      <TagSelect
        initialTags=""
        onSave={handleSaveSuggestions}
        placeholder="Search tags to suggest (up to 5)..."
      />

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(false);
        }}
        style={{
          marginTop: "4px",
          background: "transparent",
          color: "#aaa",
          border: "1px dashed #666",
          borderRadius: "4px",
          padding: "2px 6px",
          fontSize: "0.75rem",
          fontFamily: "inherit",
          cursor: "pointer",
        }}
      >
        Cancel
      </button>

      {feedback && (
        <p style={{ fontSize: "0.75rem", color: "#7abdff", margin: "4px 0 0 0" }}>
          {feedback}
        </p>
      )}
    </div>
  );
};