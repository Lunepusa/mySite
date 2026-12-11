import React, { useState, useEffect } from "react";
import { apiFetch } from "../../Profile/Auth.jsx";
import { searchTags } from "../Tag/tags.jsx";

const normalizeSearchInput = (input) => {
  if (!input || !input.trim()) return "";

  // Split top-level OR clauses on "and/or", "OR", "|", "~", ",", or spaced " / "
  const rawOrGroups = input
    .trim()
    .split(/(?:\s+\band\s*\/\s*or\b\s+|\s+\bOR\b\s+|\s+[|/]\s+|\s*[|,~]\s*)/i)
    .map((g) => g.trim())
    .filter(Boolean);

  const positiveGroups = [];
  const excludeTerms = [];

  rawOrGroups.forEach((group) => {
    // Treat spaces, "+", "&", and "AND" as AND separators
    const cleanedGroup = group.replace(/\s+\bAND\b\s+|[+&]/gi, " ");
    const tokens = cleanedGroup.match(/"[^"]+"|\S+/g) || [];

    // Expand inline slashes (e.g. "photo/video") into OR branches within this group
    let groupCombinations = [[]];

    tokens.forEach((rawToken) => {
      let token = rawToken.trim();
      if (!token || token === "-") return;

      let isExclude = false;
      if (token.startsWith("-")) {
        isExclude = true;
        token = token.slice(1).trim();
      }

      const slashParts =
        token.startsWith('"') && token.endsWith('"')
          ? [token.slice(1, -1).trim()]
          : token
              .split("/")
              .map((p) => p.replace(/^"|"$/g, "").trim())
              .filter(Boolean);

      const resolvedAlternatives = slashParts.map((part) => {
        const matches = searchTags(part);
        return matches[0] || part;
      });

      if (resolvedAlternatives.length === 0) return;

      if (isExclude) {
        resolvedAlternatives.forEach((alt) => excludeTerms.push(`-${alt}`));
      } else {
        const nextCombinations = [];
        groupCombinations.forEach((combo) => {
          resolvedAlternatives.forEach((alt) => {
            nextCombinations.push([...combo, alt]);
          });
        });
        groupCombinations = nextCombinations;
      }
    });

    groupCombinations.forEach((combo) => {
      if (combo.length > 0) {
        positiveGroups.push(combo.join("+"));
      }
    });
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
            <p style={{ fontSize: ".8em", margin: "5px 0" }}>
              Like a particular tag, or want to hide anything with a particular tag? You can add them to your{" "}
              <a href="/Profile#collapse-favoritemutedtags">favorites or mute lists!</a>
            </p>
          </>
        )}
      </div>

      {activeSearchQuery && (
        <p style={{ margin: "5px 0", color: "#aaa", fontStyle: "italic" }}>
          Searching for: <strong>"{displayedQuery}"</strong>
        </p>
      )}
    </div>
  );
};