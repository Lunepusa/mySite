import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth, apiFetch } from "../Profile/Auth.jsx";
import { ClickableTags } from "../Lounge/Tag/tags.jsx";
import Collapse from "../Utility/Collapse.jsx";
import { LinkAndText } from "../Utility/ExtractLinkandText.jsx";

export function SuggestionBox({ refreshKey = 0 }) {
  const { isLoggedIn, isAdmin } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [sort, setSort] = useState("top");
  const [statusFilter, setStatusFilter] = useState("open");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  // Per-card admin input drafts: { [id]: "note or /link" }
  const [adminDrafts, setAdminDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);

  const loadSuggestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: statusFilter });
      const res = await apiFetch(`/get-suggestions?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data.suggestions || []);
      }
    } catch (err) {
      console.error("Failed to load suggestions:", err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadSuggestions();
  }, [loadSuggestions, refreshKey]);

  const sortedSuggestions = useMemo(() => {
    const copy = [...suggestions];
    if (sort === "top") {
      copy.sort((a, b) => b.vote_count - a.vote_count || b.id - a.id);
    } else {
      copy.sort((a, b) => b.id - a.id);
    }
    return copy;
  }, [suggestions, sort]);

  const handleVote = async (id) => {
    if (!isLoggedIn) {
      setNotice("Log in or create an account to upvote ideas!");
      return;
    }
    setNotice("");

    // Optimistic toggle
    setSuggestions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVoted = !item.has_voted;
        return {
          ...item,
          has_voted: nextVoted,
          vote_count: Math.max(0, item.vote_count + (nextVoted ? 1 : -1)),
        };
      })
    );

    try {
      const res = await apiFetch("/vote-suggestion", {
        method: "POST",
        body: JSON.stringify({ suggestion_id: id }),
      });
      if (!res.ok) throw new Error("Vote failed");
      const data = await res.json();
      setSuggestions((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, has_voted: data.voted, vote_count: data.vote_count }
            : item
        )
      );
    } catch (err) {
      loadSuggestions();
    }
  };

  const handleAdminAction = async (item, action) => {
    if (action === "delete") {
      if (!window.confirm("Permanently remove this suggestion?")) return;
    }

    const admin_note = (adminDrafts[item.id] ?? item.admin_note ?? "").trim();

    setBusyId(item.id);
    setNotice("");
    try {
      const res = await apiFetch("/update-suggestion", {
        method: "POST",
        body: JSON.stringify({
          suggestion_id: item.id,
          action,
          admin_note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Action failed");
        return;
      }
      await loadSuggestions();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={{ display: "block", width: "100%", textAlign: "center" }}>
      {/* Sort & Status Filter Controls */}
      <div style={{ display: "block", width: "90%", margin: "1% auto" }}>
        <div style={{ display: "inline-block", margin: "1%" }}>
          <button
            className="button"
            onClick={() => setSort("top")}
            style={{
              background: sort === "top" ? "#fff" : "#000",
              color: sort === "top" ? "#000" : "#fff",
            }}
          >
            Top Voted
          </button>
          <button
            className="button"
            onClick={() => setSort("new")}
            style={{
              background: sort === "new" ? "#fff" : "#000",
              color: sort === "new" ? "#000" : "#fff",
            }}
          >
            Newest
          </button>
        </div>

        <div style={{ display: "inline-block", margin: "1%" }}>
          {[
            { key: "open", label: "Open" },
            { key: "completed", label: "Made" },
            { key: "rejected", label: "Declined" },
            { key: "all", label: "All" },
          ].map((tab) => (
            <button
              key={tab.key}
              className="button"
              onClick={() => setStatusFilter(tab.key)}
              style={{
                background: statusFilter === tab.key ? "#fff" : "#000",
                color: statusFilter === tab.key ? "#000" : "#fff",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <p className="notice" style={{ width: "90%", margin: "1% auto" }}>
          {notice}
        </p>
      )}

      {loading ? (
        <p>Loading suggestions...</p>
      ) : sortedSuggestions.length === 0 ? (
        <section
          style={{
            display: "inline-block",
            minWidth: "280px",
            margin: "1%",
            padding: "1%",
            border: "1px dashed #fff",
          }}
        >
          <p>No suggestions in this view yet!</p>
        </section>
      ) : (
        sortedSuggestions.map((item) => (
          <section
            key={item.id}
            style={{
              display: "inline-block",
              verticalAlign: "top",
              minWidth: "280px",
              margin: "1%",
              padding: "1%",
              border: "1px dashed #fff",
              boxSizing: "border-box",
              textAlign: "left",
            }}
          >
            {/* Left 74%: Status, Description, Tags & Admin Note/Link */}
            <div
              style={{
                display: "inline-block",
                width: "74%",
                verticalAlign: "top",
              }}
            >
              {item.status !== "open" && (
                <div style={{ display: "block", marginBottom: "1%" }}>
                  <span
                    style={{
                      display: "inline-block",
                      border: "1px dashed #fff",
                      padding: "0 1%",
                      fontSize: "0.85em",
                    }}
                  >
                    {item.status === "completed" ? "✅ Made!" : "❌ Declined"}
                  </span>
                </div>
              )}

              {item.description && (
                <p style={{ display: "block", width: "100%", margin: "1% 0" }}>
                  {item.description}
                </p>
              )}

              {item.tags && (
                <div style={{ display: "block", width: "100%", marginTop: "1%" }}>
                  <ClickableTags tags={item.tags} emptyText="" />
                </div>
              )}

              <LinkAndText raw={item.admin_note} />
            </div>

            {/* Right 25%: Vote Button (for everyone, including you) */}
            <div
              style={{
                display: "inline-block",
                width: "25%",
                verticalAlign: "top",
                textAlign: "right",
              }}
            >
              <button
                className="button"
                onClick={() => handleVote(item.id)}
                style={{
                  display: "inline-block",
                  width: "90%",
                  background: item.has_voted ? "#fff" : "#000",
                  color: item.has_voted ? "#000" : "#fff",
                  border: "1px solid #fff",
                  textAlign: "center",
                }}
              >
                ▲ {item.vote_count}
              </button>
            </div>

            {/* Collapsible Admin Controls */}
            {isAdmin && (
              <div
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "1%",
                  borderTop: "1px dashed #555",
                  paddingTop: "1%",
                }}
              >
                <Collapse
                  trigger={
                    <span
                      style={{
                        display: "inline-block",
                        cursor: "pointer",
                        color: "#7abdff",
                        fontSize: "0.9em",
                      }}
                    >
                      ⚙️ Admin Controls
                    </span>
                  }
                >
                  <div style={{ display: "block", width: "100%", marginTop: "1%" }}>
                    <p style={{ margin: "1% 0", fontSize: "0.85em", color: "#ccc" }}>
                      <strong>Submitted by:</strong> {item.submitter}
                    </p>

                    <input
                      type="text"
                      value={adminDrafts[item.id] ?? item.admin_note ?? ""}
                      onChange={(e) =>
                        setAdminDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      placeholder="/lounge#20261214, /share/token, https://..., or a note"
                      style={{
                        display: "block",
                        width: "96%",
                        margin: "1% 0",
                        padding: "1%",
                        background: "#111",
                        color: "#fff",
                        border: "1px solid #555",
                      }}
                    />

                    <div style={{ display: "block", marginTop: "1%" }}>
                      <button
                        className="button"
                        disabled={busyId === item.id}
                        onClick={() => handleAdminAction(item, "complete")}
                      >
                        Mark Made
                      </button>
                      <button
                        className="button"
                        disabled={busyId === item.id}
                        onClick={() => handleAdminAction(item, "reject_comment")}
                      >
                        Reject w/ Comment
                      </button>
                      <button
                        className="button"
                        disabled={busyId === item.id}
                        onClick={() => handleAdminAction(item, "delete")}
                        style={{ color: "#ff7a7a" }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </Collapse>
              </div>
            )}
          </section>
        ))
      )}
    </div>
  );
}