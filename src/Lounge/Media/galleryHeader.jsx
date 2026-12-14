import React, { useState, useEffect } from "react";
import { apiFetch } from "src/Profile/Auth.jsx";
import { searchTags } from "src/Lounge/Tag/tags.jsx";

const normalizeSearchInput = (input) => {
  if (!input || !input.trim()) return "";

  const rawOrGroups = input
    .trim()
    .split(/(?:\s+\bOR\b\s+|\s*[|,~]\s*)/i)
    .map((g) => g.trim())
    .filter(Boolean);

  const positiveGroups = [];
  const excludeTerms = [];

  rawOrGroups.forEach((group) => {
    const cleanedGroup = group.replace(/\s+\bAND\b\s+|[+&]/gi, " ");
    const tokens = cleanedGroup.match(/"[^"]+"|\S+/g) || [];
    const groupAndTerms = [];

    tokens.forEach((rawToken) => {
      let token = rawToken.trim();
      if (!token || token === "-") return;

      let isExclude = false;
      if (token.startsWith("-")) {
        isExclude = true;
        token = token.slice(1).trim();
      }

      if (token.startsWith('"') && token.endsWith('"') && token.length > 1) {
        token = token.slice(1, -1).trim();
      }

      if (!token) return;

      const matches = searchTags(token);
      const resolved = matches[0] || token;

      if (isExclude) {
        excludeTerms.push(`-${resolved}`);
      } else {
        groupAndTerms.push(resolved);
      }
    });

    if (groupAndTerms.length > 0) {
      positiveGroups.push(groupAndTerms.join("+"));
    }
  });

  return [...new Set([...positiveGroups, ...excludeTerms])].join("~");
};

export const GalleryHeader = ({
  searchInput,
  setSearchInput,
  activeSearchQuery,
  displayedQuery,
  triggerSearch,
  handleClearSearch,
  sortBy = "newest",
  onSortChange,
}) => {
  const [stats, setStats] = useState({ photos: 0, videos: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await apiFetch("/gallery-stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        // silent fail
      }
    };
    fetchStats();
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      const cleanQuery = normalizeSearchInput(searchInput);
      triggerSearch(cleanQuery);
    }
  };

  return (
    <div style={{ padding: "5px", textAlign: "center", background: "#111", width: "100%", maxWidth: "600px" }}>
      <h1 style={{ marginBottom: "1px" }}>Gallery</h1>
      <h2 style={{ color: "#aaa" }}>
        Total: {stats.photos} photos • {stats.videos} videos
      </h2>

      <div style={{ margin: "5px 0", width: "95%" }}>
        <input
          type="text"
          placeholder="Search (space = AND, OR = OR, -exclude)"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ padding: "8px", width: "80%", maxWidth: "100%", fontSize: "1em", borderRadius: "8px", border: "1px solid #ccc" }}
        />
        <button onClick={() => triggerSearch(normalizeSearchInput(searchInput))} style={{ marginLeft: "2px", padding: "1px 3px" }}>
          Search
        </button>
        {activeSearchQuery && (
          <>
            <button onClick={handleClearSearch} style={{ marginLeft: "2px", padding: "1px 3px" }}>
              Clear
            </button>
            
          </>
        )}
        <p style={{ fontSize: ".8em", margin: "5px 0" }}>
              Like a particular tag, or want to hide anything with a particular tag? You can add them to your{" "}
              <a href="/Profile#collapse-favoritemutedtags">favorites or mute lists!</a>
              or view all tags <a href="/tags">here!</a>
            </p>
      </div>

      {/* Sort Order Selector */}
      <div style={{ margin: "6px 0", fontSize: "0.95em" }}>
        <label htmlFor="gallery-sort" style={{ marginRight: "6px", color: "#ccc" }}>
          Sort by:
        </label>
        <select
          id="gallery-sort"
          value={sortBy}
          onChange={(e) => onSortChange?.(e.target.value)}
          style={{
            background: "#1a1a1a",
            color: "#fff",
            border: "1px dashed #ccc",
            borderRadius: "6px",
            padding: "3px 8px",
            fontFamily: "inherit",
            fontSize: "0.95em",
            cursor: "pointer",
          }}
        >
          <option value="newest">Date: Newest to oldest</option>
          <option value="oldest">Date: Oldest to newest</option>
          <option value="least_tags">Tags: Least to most</option>
          <option value="most_tags">Tags: Most to least</option>
        </select>
      </div>

      {activeSearchQuery && (
        <p style={{ margin: "5px 0", color: "#aaa", fontStyle: "italic" }}>
          Searching for: <strong>"{displayedQuery}"</strong>
        </p>
      )}
    </div>
  );
};