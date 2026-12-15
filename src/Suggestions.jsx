import React from "react";
import { Link } from "react-router-dom";
import "./styles.css";
import { SuggestionBox } from "./Menu/SuggestionBox.jsx";

export default function Suggestions() {
  return (
    <main style={{ display: "block", width: "100%", textAlign: "center" }}>
      <h1>Public Suggestion Box</h1>
      <p style={{ width: "90%", margin: "1% auto" }}>
        Upvote ideas you want to see made next, or{" "}
        <Link to="/menu" style={{ height: "auto" }}>
          build a new suggestion on the Menu page
        </Link>
        .
      </p>
      <SuggestionBox />
    </main>
  );
}