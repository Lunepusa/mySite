import React from "react";
import "./styles.css";
import { QuickMenu } from "./Menu/quickMenu.jsx";
import { CustomQuiz } from "./Menu/customQuiz.jsx";

export * from "./Menu/pricing.jsx";

export default function MenuPage() {
  return (
    <main>
      {/* Left Side: Blurbs */}
      <QuickMenu />

      {/* Right Side: Builder */}
      <CustomQuiz />
    </main>
  );
}