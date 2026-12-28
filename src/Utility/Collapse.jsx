import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "../styles.css";
import { useAnalytics } from "src/Utility/analytics/AnalyticsProvider.jsx";
import { trackOnClick } from "./analytics/trackOnClick.jsx";
import { handlerightclick } from "./handlerightclick.jsx";

export function Collapse({ trigger, children }) {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const location = useLocation();
  const { analyticsData } = useAnalytics();

  // Generate stable, URL-safe ID from trigger text (used for deep linking)
  const triggerText =
    typeof trigger === "string"
      ? trigger
      : Array.isArray(trigger.props.children)
        ? trigger.props.children.join("")
        : typeof trigger.props.children === "string"
          ? trigger.props.children
          : String(trigger.props.children || "content");

  const id = `collapse-${(triggerText || "content")
    .replace(/\s+/g, "-")
    .replace(
      /[\p{Emoji}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Emoji_Modifier_Base}\p{Emoji_Component}]/gu,
      ""
    )
    .replace(/[^\w\s]/g, "")
    .trim()
    .toLowerCase()}`;

  // Auto-expand if URL hash matches this section's ID
  useEffect(() => {
    if (location.hash === `#${id}`) {
      setIsCollapsed(false);
    }
  }, [location.hash, id]);

  const toggleCollapse = () => {
    trackOnClick(
      location.search,
      "Navigation",
      `collapsible_trigger_${id}`,
      id,
      analyticsData
    );
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div
      className="collapsible"
      id={id}
      onContextMenu={(e) => handlerightclick(id, location, e)}
      style={{background:"#444", margin: isCollapsed ? "1%" : 0
             }}
    >
      {React.cloneElement(trigger, {
        className: `collapsible-trigger ${trigger.props.className || ""}`,
        onClick: toggleCollapse,
        role: "button",
        tabIndex: 0,
        "aria-expanded": !isCollapsed,
        "aria-controls": id,
        onKeyDown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            trackOnClick(
              location.search,
              "Navigation",
              `collapsible_trigger_${id}`,
              id,
              analyticsData
            );
            setIsCollapsed(!isCollapsed);
          }
        },
      })}

      <div
        className={`collapse ${isCollapsed ? "" : "expanded"}`}
        aria-hidden={isCollapsed}
      >
        <div className="collapsible-content">{children}</div>
      </div>
    </div>
  );
}

export default Collapse;