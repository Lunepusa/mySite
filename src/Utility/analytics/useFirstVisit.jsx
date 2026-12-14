import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAnalytics } from "./AnalyticsProvider.jsx";
import { trackOnClick } from "./trackOnClick.jsx";

export const useFirstVisit = () => {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const location = useLocation();
  const { analyticsData } = useAnalytics();

  useEffect(() => {
    const hasVisited = localStorage.getItem("hasVisited");
    if (!hasVisited) {
      setShowConfirmation(true);
      // Note: we remove it immediately so refresh doesn't re-trigger
      localStorage.removeItem("hasVisited");
    }
  }, []);

  const handleAgree = () => {
    localStorage.setItem("hasVisited", "true");
    setShowConfirmation(false);
    trackOnClick(
      location.search,
      "Confirmation",
      "confirm_agree",
      "/agree",
      analyticsData
    );
  };

  const handleDecline = () => {
    localStorage.removeItem("hasVisited");
    setShowConfirmation(false);
    trackOnClick(
      location.search,
      "Confirmation",
      "confirm_decline",
      "/decline",
      analyticsData
    );
    window.location.href = "https://www.coolmathgames.com/";
  };

  return { showConfirmation, handleAgree, handleDecline };
};

export default useFirstVisit;