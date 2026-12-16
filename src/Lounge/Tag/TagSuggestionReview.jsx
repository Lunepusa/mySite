import React, { useState, useEffect, useMemo, useCallback } from "react";
import { apiFetch, R2_PUBLIC_URL } from "../../Profile/Auth.jsx";
import { Fullscreen } from "../Media/fullscreen.jsx";

export const TagSuggestionReview = ({ onReviewed }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [contributors, setContributors] = useState([]);
  const [rewardAmount, setRewardAmount] = useState("0.05");
  const [loading, setLoading] = useState(true);
  const [fullscreenKey, setFullscreenKey] = useState(null);

  const loadQueue = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/get-tag-suggestions");
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data.suggestions || []);
        setContributors(data.contributors || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  // Map unique media items to the shape <Fullscreen /> expects
  const mediaItems = useMemo(() => {
    const byKey = new Map();
    for (const s of suggestions) {
      if (!s.object_key || byKey.has(s.object_key)) continue;
      byKey.set(s.object_key, {
        key: s.object_key,
        isVideo: Boolean(s.file_type?.startsWith("video/")),
        date: s.created_date,
        tags: s.current_tags || "",
      });
    }
    return Array.from(byKey.values());
  }, [suggestions]);

  const fullscreenItem = fullscreenKey
    ? mediaItems.find((m) => m.key === fullscreenKey) || null
    : null;

  const closeFullscreen = useCallback(() => setFullscreenKey(null), []);

  const goPrev = useCallback(() => {
    setFullscreenKey((currentKey) => {
      if (!currentKey) return null;
      const idx = mediaItems.findIndex((m) => m.key === currentKey);
      return idx > 0 ? mediaItems[idx - 1].key : currentKey;
    });
  }, [mediaItems]);

  const goNext = useCallback(() => {
    setFullscreenKey((currentKey) => {
      if (!currentKey) return null;
      const idx = mediaItems.findIndex((m) => m.key === currentKey);
      return idx !== -1 && idx < mediaItems.length - 1
        ? mediaItems[idx + 1].key
        : currentKey;
    });
  }, [mediaItems]);

  const handleReview = async (id, action) => {
    const res = await apiFetch("/review-tag-suggestion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ids: [id],
        action,
        rewardAmount: parseFloat(rewardAmount) || 0,
      }),
    });

    if (res.ok) {
      await loadQueue();
      onReviewed?.();
    }
  };

  const displayReward = (parseFloat(rewardAmount) || 0).toFixed(2);

  return (
    <div style={{ textAlign: "left" }}>
      <div style={{ marginBottom: "10px", fontSize: "0.9em", color: "#ccc" }}>
        <label>
          <strong>Wallet reward per approved tag: $</strong>
          <input
            type="number"
            step="0.05"
            min="0"
            value={rewardAmount}
            onChange={(e) => setRewardAmount(e.target.value)}
            style={{
              width: "70px",
              marginLeft: "4px",
              padding: "2px 4px",
              background: "#111",
              color: "#fff",
              border: "1px dashed #7abdff",
              borderRadius: "4px",
            }}
          />
        </label>
      </div>

      {contributors.length > 0 && (
        <div style={{ marginBottom: "10px", fontSize: "0.9em", color: "#ccc" }}>
          <strong>Approved Tag Contributors:</strong>{" "}
          {contributors.map((c) => `${c.username} (${c.approved_count})`).join(" • ")}
        </div>
      )}

      {loading ? (
        <p>Loading tag suggestions...</p>
      ) : suggestions.length === 0 ? (
        <p style={{ color: "#aaa" }}>No pending tag suggestions.</p>
      ) : (
        <div>
          {suggestions.map((s) => {
            const isVideo = s.file_type?.startsWith("video/");
            const thumb = isVideo
              ? `${R2_PUBLIC_URL}/cdn-cgi/image/width=120,quality=80,format=auto/${s.object_key.replace(/\.[^/.]+$/, "")}_thumb.jpg`
              : `${R2_PUBLIC_URL}/cdn-cgi/image/width=120,quality=80,format=auto/${s.object_key}`;

            return (
              <div
                key={s.id}
                style={{
                  display: "inline-block",
                  verticalAlign: "top",
                  margin: "4px",
                  padding: "6px",
                  border: "1px dashed #666",
                  borderRadius: "8px",
                  maxWidth: "200px",
                  background: "#111",
                }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setFullscreenKey(s.object_key)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setFullscreenKey(s.object_key);
                    }
                  }}
                  style={{
                    position: "relative",
                    width: "fit-content",
                    margin: "0 auto 4px auto",
                    cursor: "pointer",
                    borderRadius: "6px",
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={thumb}
                    alt=""
                    style={{
                      height: "90px",
                      width: "auto",
                      display: "block",
                    }}
                  />
                  {isVideo && (
                    <div
                      style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        background: "rgba(0,0,0,0.6)",
                        borderRadius: "50%",
                        width: "28px",
                        height: "28px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontSize: "0.85em",
                        pointerEvents: "none",
                      }}
                    >
                      ▶
                    </div>
                  )}
                </div>
                <div style={{ fontSize: "0.85em" }}>
                  <strong style={{ color: "#7abdff" }}>+{s.tag}</strong>
                  <div style={{ fontSize: "0.8em", color: "#aaa" }}>
                    by {s.username || "Guest"}{" "}
                    {s.user_id ? (
                      <span style={{ color: "lightgreen" }}>(+${displayReward})</span>
                    ) : (
                      <span>(no wallet)</span>
                    )}
                  </div>
                  <div style={{ fontSize: "0.75em", color: "#777", margin: "2px 0" }}>
                    Current: {s.current_tags || "none"}
                  </div>
                </div>
                <div style={{ marginTop: "4px", display: "flex", gap: "4px" }}>
                  <button
                    type="button"
                    onClick={() => handleReview(s.id, "approve")}
                    style={{
                      background: "#28a745",
                      color: "#fff",
                      border: "none",
                      borderRadius: "4px",
                      padding: "2px 6px",
                      cursor: "pointer",
                    }}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReview(s.id, "reject")}
                    style={{
                      background: "#dc3545",
                      color: "#fff",
                      border: "none",
                      borderRadius: "4px",
                      padding: "2px 6px",
                      cursor: "pointer",
                    }}
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {fullscreenItem && (
        <Fullscreen
          item={fullscreenItem}
          media={mediaItems}
          closeFullscreen={closeFullscreen}
          goPrev={goPrev}
          goNext={goNext}
        />
      )}
    </div>
  );
};
