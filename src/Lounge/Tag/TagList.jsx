import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { fetchTagCountsOnce, getPublicTagDirectory } from "./tags.jsx";

export default function TagList() {
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [sortBy, setSortBy] = useState("count"); // "count" | "alpha"

  useEffect(() => {
    fetchTagCountsOnce().then((data) => {
      setCounts(data || {});
      setLoading(false);
    });
  }, []);

  const filteredTags = useMemo(() => {
    const directory = getPublicTagDirectory(counts);
    const q = filter.toLowerCase().trim();

    const matching = q
      ? directory.filter(
          ({ tag, synonyms }) =>
            tag.toLowerCase().includes(q) ||
            synonyms.some((s) => s.toLowerCase().includes(q))
        )
      : directory;

    return [...matching].sort((a, b) => {
      if (sortBy === "count" && b.count !== a.count) {
        return b.count - a.count;
      }
      return a.tag.localeCompare(b.tag);
    });
  }, [counts, filter, sortBy]);

  return (
    <div
      style={{
        display: "block",
maxWidth :"90%",
        margin: "0 auto",
        textAlign: "left",
      }}
    >
      <div style={{ display: "block", marginBottom: "10px" }}>
        <Link
          to="/lounge"
          style={{ color: "#7abdff", textDecoration: "none", height: "auto" }}
        >
          ← Back to Lounge
        </Link>
      </div>

      <h1 style={{ marginBottom: "4px" }}>All Tags & Synonyms</h1>
      <p style={{ color: "#aaa", marginTop: 0 }}>
        Click any tag to search the gallery for it. Searching any listed synonym
        also maps to that tag.
        <br /> See a picture or video that you think should have one of the below tags? view the tags on that media then click suggest tags for me to review it!
        <br /> think i should add a tag to this list? Let me know what tag!
        <br /> <b> Just because a tag is here, does not mean I have or will ever make content with that tag</b>
      </p>

      {/* Filter & Sort Controls */}
      <div
        style={{
          gap: "8px",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          placeholder="Filter tags or synonyms..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            fontSize: "1em",
            borderRadius: "8px",
            border: "1px solid #ccc",
            background: "#111",
            color: "#fff",
          }}
        />
        <button
          type="button"
          className="button"
          onClick={() =>
            setSortBy((prev) => (prev === "count" ? "alpha" : "count"))
          }
          style={{cursor: "pointer" }}
        >
          Sort: {sortBy === "count" ? "Most Used" : "A–Z"}
        </button>
      </div>

      {loading ? (
        <p style={{ color: "#aaa" }}>Loading tag counts...</p>
      ) : filteredTags.length === 0 ? (
        <p style={{ color: "#aaa" }}>No tags or synonyms match "{filter}".</p>
      ) : (
        <div style={{ display: "block" }}>
          {filteredTags.map(({ tag, count, synonyms }) => (
            <div
              key={tag}
              style={{
                display: "block",
                border: "1px dashed #555",
                borderRadius: "8px",
                background: "#111",
                maxWidth: "30%",
              }}
            >
              <a
                href={`/lounge#${encodeURIComponent(tag)}`}
                style={{
                  color: "#7abdff",
                  textDecoration: "none",
                  fontWeight: "bold",
                  fontSize: "1em",
                  height: "auto",
                  margin: "0",
                }}
              >
                {tag} ({count})
              </a>
<div>
              {synonyms.length > 0 && (
                <span
                  style={{
                    color: "#aaa",
                    fontSize: "0.7em",
                  }}
                >
                  AKA: {synonyms.join(", ")}
                </span>
              )}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}