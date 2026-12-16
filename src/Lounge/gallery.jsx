import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom"; // NEW
import { useAuth, apiFetch } from "../Profile/Auth.jsx";
import { GalleryHeader } from "./Media/galleryHeader.jsx";
import { UpdateMedia } from "./Media/updateMedia.jsx";
import { Fullscreen } from "./Media/fullscreen.jsx";
import { DayHeader } from "./Media/dayHeader.jsx";
import { MediaItem } from "./Media/mediaItem.jsx";
import { mediaGroups } from "./Media/mediaGroups.jsx";
import { sortDates } from "./Media/sortDates.jsx";
import { SuggestionBox } from "../Menu/SuggestionBox.jsx";
import {CustomQuiz} from "src/Menu/customQuiz.jsx";
import Collapse from "src/Utility/Collapse.jsx";

const gallery = () => {
  const { isAdmin } = useAuth();
  const location = useLocation(); // NEW

  // --- State ---
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [fullscreenItem, setFullscreenItem] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearchQuery, setActiveSearchQuery] = useState("");
  const [displayedQuery, setDisplayedQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState(() => new Set());

  // --- Refs ---
  const offsetRef = useRef(0);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const loadMoreButtonRef = useRef(null);
  const sortByRef = useRef(sortBy); // NEW
  const lastSyncedQueryRef = useRef(null); // NEW

  useEffect(() => {
    sortByRef.current = sortBy;
  }, [sortBy]);

  const isDateSort = sortBy === "newest" || sortBy === "oldest";

  // --- Derived Data ---
  const displayGroups = useMemo(() => {
    if (isDateSort) {
      const grouped = mediaGroups(media);
      const dates = sortDates(grouped);
      const orderedDates = sortBy === "oldest" ? [...dates].reverse() : dates;

      return orderedDates.map((date) => {
        const getT = (k) => k.split("/").pop().split("_")[1]?.split(".")[0] || "0";
        const orderedItems = [...grouped[date].items].sort((a, b) =>
          sortBy === "oldest"
            ? getT(a.key).localeCompare(getT(b.key))
            : getT(b.key).localeCompare(getT(a.key))
        );
        return {
          id: date,
          date,
          items: orderedItems,
        };
      });
    }

    // Tag-ordered layout: group consecutive items that share the same date
    const runs = [];
    media.forEach((item) => {
      const date = item.date || "Unknown";
      const lastRun = runs[runs.length - 1];

      if (lastRun && lastRun.date === date) {
        lastRun.items.push(item);
      } else {
        runs.push({
          id: `${date}-${runs.length}`,
          date,
          items: [item],
        });
      }
    });

    return runs;
  }, [media, isDateSort, sortBy]);

  // --- Core Logic ---
  const loadMoreGroups = useCallback(
    async (targetOffset, queryToUse, sortToUse = "newest", ignoreChecks = false) => {
      if (!ignoreChecks && (loadingRef.current || !hasMoreRef.current)) return;

      loadingRef.current = true;
      setLoading(true);

      try {
        const params = new URLSearchParams({
          offset: targetOffset.toString(),
          limit: "100",
          sort: sortToUse,
        });
        if (queryToUse?.trim()) params.append("q", queryToUse);

        const res = await apiFetch(`/media?${params.toString()}`);
        const data = await res.json();

        hasMoreRef.current = data.media.length === 100;
        offsetRef.current = targetOffset + data.media.length;

        setMedia((prev) => (targetOffset === 0 ? data.media : [...prev, ...data.media]));
        setHasMore(hasMoreRef.current);
      } catch (err) {
        console.error("Load error:", err);
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    []
  );

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    setMedia([]);
    offsetRef.current = 0;
    hasMoreRef.current = true;
    setHasMore(true);
    loadMoreGroups(0, activeSearchQuery, newSort, true);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setActiveSearchQuery("");
    setDisplayedQuery("");
    setMedia([]);
    offsetRef.current = 0;
    hasMoreRef.current = true;
    setHasMore(true);
    lastSyncedQueryRef.current = ""; // NEW
    loadMoreGroups(0, "", sortBy, true);
    window.history.pushState(null, "", window.location.pathname);
  };

  const triggerSearch = (normalizedQuery) => {
    const cleanQuery = normalizedQuery || ""; // NEW
    setActiveSearchQuery(cleanQuery);
    setDisplayedQuery(cleanQuery || "(no terms)");
    setMedia([]);
    offsetRef.current = 0;
    hasMoreRef.current = true;
    setHasMore(true);
    lastSyncedQueryRef.current = cleanQuery; // NEW
    loadMoreGroups(0, cleanQuery, sortBy, true);

    if (cleanQuery) {
      window.history.pushState(null, "", `#${encodeURIComponent(cleanQuery)}`);
    } else {
      window.history.pushState(null, "", window.location.pathname);
    }
  };

  // Fullscreen Navigation
  const openFullscreen = (item) => setFullscreenItem(item);
  const closeFullscreen = () => setFullscreenItem(null);
  const goNext = () => {
    const idx = media.findIndex((m) => m.key === fullscreenItem.key);
    if (idx < media.length - 1) setFullscreenItem(media[idx + 1]);
  };
  const goPrev = () => {
    const idx = media.findIndex((m) => m.key === fullscreenItem.key);
    if (idx > 0) setFullscreenItem(media[idx - 1]);
  };

  // UPDATED: Initial Load + Sync URL hash (#date or #tag) to gallery search
  useEffect(() => {
    const readHashQuery = () => {
      const raw = window.location.hash.slice(1);
      if (!raw) return "";
      try {
        return decodeURIComponent(raw).trim();
      } catch {
        return raw.trim();
      }
    };

    const syncFromHash = () => {
      const hashQuery = readHashQuery();
      if (hashQuery === lastSyncedQueryRef.current) return;
      lastSyncedQueryRef.current = hashQuery;

      setSearchInput(hashQuery);
      setActiveSearchQuery(hashQuery);
      setDisplayedQuery(hashQuery);
      setMedia([]);
      offsetRef.current = 0;
      hasMoreRef.current = true;
      setHasMore(true);
      loadMoreGroups(0, hashQuery, sortByRef.current, true);
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [location.hash, loadMoreGroups]);

  return (
    <>
      <GalleryHeader
        searchInput={searchInput}
        setSearchInput={setSearchInput}
        activeSearchQuery={activeSearchQuery}
        displayedQuery={displayedQuery}
        triggerSearch={triggerSearch}
        handleClearSearch={handleClearSearch}
        sortBy={sortBy}
        onSortChange={handleSortChange}
      />

      {!!isAdmin && (
        <UpdateMedia
          media={media}
          setMedia={setMedia}
          multiSelectMode={multiSelectMode}
          setMultiSelectMode={setMultiSelectMode}
          selectedItems={selectedItems}
          setSelectedItems={setSelectedItems}
        />
      )}

      {fullscreenItem && (
        <Fullscreen
          item={fullscreenItem}
          media={media}
          closeFullscreen={closeFullscreen}
          goPrev={goPrev}
          goNext={goNext}
        />
      )}

      <div style={{ padding: "2px", maxWidth: "90%", margin: "0 auto" }}>
        {displayGroups.map((group) => (
          <div
            key={group.id}
            style={{
              marginBottom: "5px",
              border: "1px dashed white",
              width: "fit-content",
              maxWidth: "100%",
            }}
          >
            <DayHeader
              date={group.date}
              items={group.items}
              caption={group.items[0]?.caption}
              media={media}
              setMedia={setMedia}
            />

            <div style={{ textAlign: "center" }}>
              {group.items.map((item) => (
                <MediaItem
                  key={item.key}
                  item={item}
                  multiSelectMode={multiSelectMode}
                  selectedItems={selectedItems}
                  setSelectedItems={setSelectedItems}
                  openFullscreen={openFullscreen}
                />
              ))}
            </div>
          </div>
        ))}

        {hasMore && (
          <div ref={loadMoreButtonRef} style={{ width: "100%" }}>
            <button
              onClick={() => loadMoreGroups(offsetRef.current, activeSearchQuery, sortBy)}
              disabled={loading}
              style={{ display: "block", margin: "10px auto", padding: "2px 5px", fontSize: "1.1em" }}
            >
              {loading ? "Loading..." : "Load More"}
            </button>
          </div>
        )}
      </div>
      <div style={{display:"block"}}>
       <SuggestionBox searchQuery={activeSearchQuery} searchMode />
       < Collapse trigger={
          <h2>dont see what you want? submit a new suggestion!</h2>
          }>
<CustomQuiz />
        </Collapse>
      </div>
    </>
  );
};

export default gallery;
