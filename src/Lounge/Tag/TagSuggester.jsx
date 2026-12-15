import React, { useState, useEffect } from "react";
import { useAuth, apiFetch } from "../../Profile/Auth.jsx";
import { searchTags, normalizeTags, fetchTagCountsOnce } from "./tags.jsx";

const MAX_SUGGESTED_TAGS = 5;

const getOrCreateGuestId = () => {
  try {
    let id = localStorage.getItem("lp_guest_id");
    if (!id) {
      id = "guest_" + Math.random().toString(36).slice(2, 11);
      localStorage.setItem("lp_guest_id", id);
    }
    return id;
  } catch {
    return "guest_" + Math.random().toString(36).slice(2, 11);
  }
};

export const TagSuggester = ({ objectKey }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [counts, setCounts] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (open) {
      fetchTagCountsOnce().then(setCounts);
    }
  }, [open]);

  useEffect(() => {
    const trimmed = inputValue.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }
    const matches = searchTags(trimmed).filter(
      (tag) => !selectedTags.includes(tag)
    );
    setSuggestions(matches);
  }, [inputValue, selectedTags]);

  const addTag = (rawTag) => {
    if (selectedTags.length >= MAX_SUGGESTED_TAGS) {
      setFeedback(`You can suggest up to ${MAX_SUGGESTED_TAGS} tags at once.`);
      return;
    }
    const normalized = normalizeTags([rawTag])[0] || rawTag.trim();
    if (!normalized) return;

    if (!selectedTags.includes(normalized)) {
      setSelectedTags((prev) => [...prev, normalized]);
    }
    setInputValue("");
    setSuggestions([]);
    setFeedback("");
  };

  const removeTag = (tagToRemove) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (suggestions.length > 0) {
        addTag(suggestions[0]);
      } else if (inputValue.trim()) {
        const matched = normalizeTags([inputValue.trim()])[0];
        if (matched) {
          addTag(matched);
        } else {
          setFeedback("Pick a valid tag from the dropdown list.");
        }
      }
    }
  };

  const handleSubmit = async (e) => {
    e.stopPropagation();
    if (submitting) return;

    // Include a typed tag if the user clicked Submit without clicking the dropdown first
    let finalTags = [...selectedTags];
    if (inputValue.trim()) {
      const matched = suggestions[0] || normalizeTags([inputValue.trim()])[0];
      if (
        matched &&
        !finalTags.includes(matched) &&
        finalTags.length < MAX_SUGGESTED_TAGS
      ) {
        finalTags.push(matched);
        setInputValue("");
      }
    }

    if (finalTags.length === 0) {
      setFeedback("Search and select at least one tag from the list first.");
      return;
    }

    setSubmitting(true);
    setFeedback("");

    try {
      const res = await apiFetch("/suggest-tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          object_key: objectKey,
          tags: finalTags,
          guest_id: user ? null : getOrCreateGuestId(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit");

      setSelectedTags([]);
      setInputValue("");
      setOpen(false);
      setFeedback(
        data.message || `Sent ${data.added} tag(s) for review! Thank you!`
      );
    } catch (err) {
      setFeedback(err.message || "Failed to submit tags.");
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
            setFeedback("");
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
        </button>{" "}
        <span style={{ fontSize: "0.75rem", color: "#ccc" }}>
          Get $0.05 added to your wallet for each tag I approve!
        </span>

        {feedback && (
          <p style={{ fontSize: "0.75rem", color: "#7abdff", margin: "4px 0 0 0" }}>
            {feedback}{" "}
            <span
              onClick={(e) => {
                e.stopPropagation();
                setFeedback("");
              }}
              style={{ cursor: "pointer", color: "#aaa", marginLeft: "4px" }}
            >
              [×]
            </span>
          </p>
        )}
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

      {selectedTags.length > 0 && (
        <div style={{ marginBottom: "4px" }}>
          {selectedTags.map((tag) => (
            <span
              key={tag}
              style={{
                display: "inline-block",
                background: "#222",
                color: "#7abdff",
                border: "1px solid #7abdff",
                borderRadius: "6px",
                padding: "1px 6px",
                margin: "2px",
                fontSize: "0.75rem",
              }}
            >
              {tag}{" "}
              <span
                onClick={() => removeTag(tag)}
                style={{ cursor: "pointer", fontWeight: "bold", color: "#fff" }}
              >
                ×
              </span>
            </span>
          ))}
        </div>
      )}

      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={`Search tags to suggest (${selectedTags.length}/${MAX_SUGGESTED_TAGS})...`}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "4px 6px",
          background: "#222",
          border: "1px solid #555",
          color: "#fff",
          borderRadius: "4px",
          fontSize: "0.8rem",
          fontFamily: "inherit",
        }}
      />

      {suggestions.length > 0 && (
        <div
          style={{
            maxHeight: "120px",
            overflowY: "auto",
            background: "#1a1a1a",
            border: "1px solid #555",
            borderTop: "none",
            borderRadius: "0 0 4px 4px",
          }}
        >
          {suggestions.map((tag) => (
            <div
              key={tag}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addTag(tag);
              }}
              style={{
                padding: "3px 6px",
                cursor: "pointer",
                fontSize: "0.8rem",
                borderBottom: "1px solid #2a2a2a",
              }}
            >
              {tag} ({counts[tag] || 0})
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: "6px", display: "flex", gap: "6px", alignItems: "center" }}>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            background: "#7abdff",
            color: "#000",
            border: "none",
            borderRadius: "4px",
            padding: "2px 8px",
            fontSize: "0.75rem",
            fontWeight: "bold",
            fontFamily: "inherit",
            cursor: submitting ? "not-allowed" : "pointer",
          }}
        >
          {submitting ? "Sending..." : "Submit"}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
            setFeedback("");
          }}
          style={{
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
      </div>

      {feedback && (
        <p style={{ fontSize: "0.75rem", color: "#ff8a8a", margin: "4px 0 0 0" }}>
          {feedback}
        </p>
      )}
    </div>
  );
};