import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { BrowserRouter } from "react-router-dom";
import { AnalyticsProvider } from "src/Utility/analytics/AnalyticsProvider.jsx";

import App from "./App";

const root = createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <AnalyticsProvider>
      <App /> <br /> <br />
    </AnalyticsProvider>
  </BrowserRouter>
);
