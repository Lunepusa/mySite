import React from "react";
import { Link } from "react-router-dom";
import "./styles.css";
import { SuggestionBox } from "./Menu/SuggestionBox.jsx";
import {Collapse} from "src/Utility/Collapse.jsx";
import {CustomQuiz} from "src/Menu/customQuiz.jsx";
export default function Suggestions() {
  return (
    <main style={{ display: "block", width: "100%", textAlign: "center" }}>
      <h1>Public Suggestion Box</h1>
      <p style={{ width: "90%", margin: "1% auto" }}>
        Upvote ideas you want to see made next, or{" "}
        <Collapse trigger={
          <p>build a new suggestion</p>
          }>
<CustomQuiz />
        </Collapse>
          
        
      </p>
      <SuggestionBox />
    </main>
  );
}