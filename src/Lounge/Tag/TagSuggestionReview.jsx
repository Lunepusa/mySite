import React, { useState, useEffect, useMemo, useCallback } from "react";
import { apiFetch, R2_PUBLIC_URL } from "src/Profile/Auth.jsx";
import { Fullscreen } from "src/Lounge/Media/fullscreen.jsx";

export const TagSuggestionReview = ({ onReviewed }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [contributors, setContributors] = useState([]);
  const [rewardAmount, setRewardAmount] = useState("0.05");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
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

  const handleReview = async (s, action) => {
    setBusyId(s.id);
    try {
      const res = await apiFetch("/review-tag-suggestion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ids: [s.id],
          action,
          rewardAmount: parseFloat(rewardAmount) || 0,
        }),
      });

      if (!res.ok) return;

      // Update local state instead of calling loadQueue() so the view doesn't flash/reload
      setSuggestions((prev) => {
        if (action === "approve") {
          const tagLower = s.tag.toLowerCase();
          return prev
            .filter(
              (item) =>
                item.id !== s.id &&
                !(
                  item.object_key === s.object_key &&
                  item.tag.toLowerCase() === tagLower
                )
            )
            .map((item) => {
              if (item.object_key !== s.object_key) return item;
              const current = (item.current_tags || "")
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean);
              if (current.some((t) => t.toLowerCase() === tagLower)) return item;
              return {
                ...item,
                current_tags: [...current, s.tag].join(", "),
              };
            });
        }
        return prev.filter((item) => item.id !== s.id);
      });

      if (action === "approve" && s.user_id) {
        setContributors((prev) => {
          const idx = prev.findIndex((c) => c.user_id === s.user_id);
          if (idx === -1) {
            return [
              ...prev,
              {
                user_id: s.user_id,
                username: s.username || "User",
                approved_count: 1,
              },
            ].sort((a, b) => b.approved_count - a.approved_count);
          }
          return prev
            .map((c, i) =>
              i === idx ? { ...c, approved_count: c.approved_count + 1 } : c
            )
            .sort((a, b) => b.approved_count - a.approved_count);
        });
      }

      onReviewed?.();
    } finally {
      setBusyId(null);
    }
  };

  const displayReward = (parseFloat(rewardAmount) || 0).toFixed(2);

  return (
    <div style={{ textAlign: "left" }}>
      <div>
        <label>
          <strong>Wallet reward per approved tag: $</strong>
          <input
            type="number"
            step="0.05"
            min="0"
            value={rewardAmount}
            onChange={(e) => setRewardAmount(e.target.value)}
            style={{ width: "70px" }}
          />
        </label>
      </div>

      {contributors.length > 0 && (
        <div>
          <strong>Approved Tag Contributors:</strong>{" "}
          {contributors
            .map((c) => `${c.username} (${c.approved_count})`)
            .join(" • ")}
        </div>
      )}

      {loading ? (
        <p>Loading tag suggestions...</p>
      ) : suggestions.length === 0 ? (
        <p>No pending tag suggestions.</p>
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
                  maxWidth: "200px",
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
                  style={{ cursor: "pointer", position: "relative" }}
                >
                  <img
                    src={thumb}
                    alt=""
                    style={{ height: "90px", width: "auto" }}
                  />
                  {isVideo && <span>▶</span>}
                </div>
                <div>
                  <strong style={{ color: "#7abdff" }}>+{s.tag}</strong>
                  <div>
                    by {s.username || "Guest"}{" "}
                    {s.user_id ? (
                      <span style={{ color: "lightgreen" }}>
                        (+${displayReward})
                      </span>
                    ) : (
                      <span>(no wallet)</span>
                    )}
                  </div>
                  <div>Current: {s.current_tags || "none"}</div>
                </div>
                <div>
                  <button
                    type="button"
                    disabled={busyId === s.id}
                    onClick={() => handleReview(s, "approve")}
                    style={{ background: "#28a745", color: "#fff" }}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === s.id}
                    onClick={() => handleReview(s, "reject")}
                    style={{ background: "#dc3545", color: "#fff" }}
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
