import React, { useState } from "react";
import { apiFetch, R2_PUBLIC_URL } from "src/Profile/Profile.jsx";

// Built-in fallback: stays active if you comment out the temporary block below
let TempAdminTools = () => null;

// ============================================================================
// TEMPORARY SCRIPT START (Comment out or delete everything between here & END)
// ============================================================================
const DURATION_TAGS = ["under1min", "1to5min", "5to10min", "over10min"];

const getDurationTag = (seconds) => {
  if (typeof seconds !== "number" || seconds <= 0) return null;
  if (seconds < 60) return "under1min";
  if (seconds < 300) return "1to5min";
  if (seconds < 600) return "5to10min";
  return "over10min";
};

const getRemoteVideoDuration = (videoUrl) => {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;

    let settled = false;
    const finish = (seconds) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.src = "";
      video.remove();
      resolve(seconds);
    };

    const timeoutId = setTimeout(() => finish(0), 10000);

    video.onloadedmetadata = () => {
      const secs = isFinite(video.duration) ? Math.round(video.duration) : 0;
      finish(secs);
    };

    video.onerror = () => finish(0);
    video.src = videoUrl;
  });
};

TempAdminTools = () => {
  const [running, setRunning] = useState(false);
  const [progressText, setProgressText] = useState("");

  const handleBackfillDurations = async () => {
    if (
      !window.confirm(
        "Scan all existing videos in batches of 100 and backfill their duration + duration tags?"
      )
    ) {
      return;
    }

    setRunning(true);
    setProgressText("Starting...");

    try {
      let currentOffset = 0;
      const batchLimit = 100;
      let keepFetching = true;
      let updatedCount = 0;
      let skippedCount = 0;

      const cleanR2Url = R2_PUBLIC_URL.replace(/\/$/, "");

      while (keepFetching) {
        setProgressText(`Batch ${currentOffset / batchLimit + 1} (${updatedCount} updated)`);

        const res = await apiFetch(
          `/media?offset=${currentOffset}&limit=${batchLimit}&q=video`
        );
        if (!res.ok) {
          throw new Error(`Failed to fetch batch at offset ${currentOffset}`);
        }

        const data = await res.json();
        const batch = data.media || [];

        for (const item of batch) {
          const videoKey = item.key || item.object_key;
          if (!videoKey) continue;

          const existingTags = (item.tags || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);

          if (existingTags.some((t) => DURATION_TAGS.includes(t))) {
            skippedCount++;
            continue;
          }

          const absoluteVideoUrl = `${cleanR2Url}/${videoKey}`;
          const durationSeconds = await getRemoteVideoDuration(absoluteVideoUrl);
          const bucketTag = getDurationTag(durationSeconds);

          if (!durationSeconds || !bucketTag) {
            console.warn(`⚠️ Could not read duration for ${videoKey}`);
            continue;
          }

          const updateRes = await apiFetch("/bulk-update", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              keys: [videoKey],
              removedTags: DURATION_TAGS,
              addedTags: [bucketTag],
              duration: durationSeconds,
            }),
          });

          if (updateRes.ok) {
            updatedCount++;
            setProgressText(`Batch ${currentOffset / batchLimit + 1} (${updatedCount} updated)`);
            console.log(`✅ ${videoKey} -> ${durationSeconds}s [${bucketTag}]`);
          }
        }

        if (batch.length < batchLimit) {
          keepFetching = false;
        } else {
          currentOffset += batchLimit;
          await new Promise((r) => setTimeout(r, 1000));
        }
      }

      alert(
        `Duration backfill complete! Updated: ${updatedCount}, Skipped (already tagged): ${skippedCount}`
      );
    } catch (err) {
      console.error("Duration backfill error:", err);
      alert("Backfill failed: " + err.message);
    } finally {
      setRunning(false);
      setProgressText("");
    }
  };

  return (
    <button
      onClick={handleBackfillDurations}
      disabled={running}
      style={{
        background: "#007bff",
        color: "white",
        border: "none",
        padding: "2px 8px",
        borderRadius: "4px",
        cursor: running ? "not-allowed" : "pointer",
        fontWeight: "bold",
        display: "inline-block",
        margin: "0 5px",
        verticalAlign: "middle",
      }}
    >
      {running ? progressText || "Backfilling..." : "Backfill Durations"}
    </button>
  );
};
// ============================================================================
// TEMPORARY SCRIPT END
// ============================================================================

export { TempAdminTools };
export default TempAdminTools;