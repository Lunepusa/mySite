import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth, apiFetch } from "../Profile/Auth.jsx";
import {
  ClickableTags,
  FEATURED_STANDARD_TAGS,
  STANDARD_MENU_TAGS,
  FEATURED_PREP_TAGS,
  PREP_MENU_TAGS,
  searchTags,
  TAG_BY_NAME,
} from "../Lounge/Tag/tags.jsx";
import { TabButton } from "../Utility/TabButton.jsx";
import { SelectionButton } from "../Utility/SelectionButton.jsx";
import { KinkPill } from "../Utility/KinkPill.jsx";
import { ToggleRow } from "../Utility/ToggleRow.jsx";
import {
  QTY,
  calculatePrice,
  picMin,
  vidMin,
  callMin,
  sextMin,
  picvanMax,
  vidvanMax,
  callvanMax,
  sextvanMax,
} from "./pricing.jsx";
import { getDynamicPlaceholder } from "./customOptions.jsx";

export function CustomQuiz() {
  const { isLoggedIn } = useAuth();

  const [submitStatus, setSubmitStatus] = useState("idle");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [lastSubmittedTags, setLastSubmittedTags] = useState("");

  const [category, setCategory] = useState("custom");
  const [subType, setSubType] = useState("video");
  const [quantity, setQuantity] = useState(3);
  const [isExclusive, setIsExclusive] = useState(false);
  const [description, setDescription] = useState("");

  const [selectedPrep, setSelectedPrep] = useState([]);
  const [selectedStandard, setSelectedStandard] = useState([]);
  const [estimate, setEstimate] = useState(0);

  const [showAllStandard, setShowAllStandard] = useState(false);
  const [showAllPrep, setShowAllPrep] = useState(false);
  const [standardQuery, setStandardQuery] = useState("");
  const [prepQuery, setPrepQuery] = useState("");

  // --- DYNAMIC CONTENT LIMITS ---
  let contentMinutes = quantity;
  if (subType === "photo") contentMinutes = quantity * 0.5;
  if (subType === "sexting") contentMinutes = quantity * 0.5;
  if (category === "rating") contentMinutes = 5;

  const maxKinks = Math.max(2, Math.floor(contentMinutes / 2.5));
  const currentKinksCount = selectedPrep.length + selectedStandard.length;

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    if (cat === "custom") setSubType("video");
    if (cat === "rating") setSubType("text");
    if (cat === "live") setSubType("call");
    setIsExclusive(false);
  };

  const handleSubTypeChange = (type) => {
    setSubType(type);
  };

  const toggleKink = (kink, type) => {
    const list = type === "prep" ? selectedPrep : selectedStandard;
    const setList = type === "prep" ? setSelectedPrep : setSelectedStandard;
    if (list.includes(kink)) {
      setList(list.filter((k) => k !== kink));
    } else if (currentKinksCount < maxKinks) {
      setList([...list, kink]);
    }
  };

  const handleAttemptSubmit = async (type) => {
    setSubmitError("");

    if (type === "custom") {
      setSubmitStatus("custom");
      return;
    }

    if (!description.trim() && currentKinksCount === 0) {
      setSubmitError("Add a short description or select at least one tag first!");
      return;
    }

    setIsSubmitting(true);
    try {
      const combinedTags = [...selectedStandard, ...selectedPrep];
      const res = await apiFetch("/submit-suggestion", {
        method: "POST",
        body: JSON.stringify({
          tags: combinedTags,
          description,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit suggestion.");
      }

      setLastSubmittedTags(combinedTags.join(","));
      setDescription("");
      setSelectedStandard([]);
      setSelectedPrep([]);
      setSubmitStatus("suggestion");
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- FEED THE ENGINE ---
  useEffect(() => {
    let discussion = QTY.BASE_DISCUSSION;
    let setup = QTY.BASE_SETUP_VID;
    let content = quantity;
    let markups = 0;
    let discounts = 0;

    if (category === "rating") {
      if (subType === "text") {
        discussion = QTY.BASE_DISC_TEXT_RATING;
        setup = 0;
        content = 0;
      } else if (subType === "vid_rating") {
        discussion = QTY.BASE_DISCUSSION;
        setup = QTY.BASE_SETUP_VID_RATING;
        content = 5;
        markups = 1;
        discounts = 1;
      }
    } else if (category === "live") {
      if (subType === "call") {
        discussion = 0;
        setup = QTY.BASE_SETUP_CALL;
        content = quantity;
        markups = 1;
      } else if (subType === "sexting") {
        discussion = quantity * 0.5;
        setup = QTY.BASE_SETUP_SEXT;
        content = quantity * 0.5;
      }
    } else {
      if (subType === "photo") {
        setup = QTY.BASE_SETUP_PIC;
        content = quantity * 0.5;
      }
      if (isExclusive) markups += 1;
    }

    setup += selectedPrep.length * QTY.EXTRA_PREP_TAG_MINS;

    setEstimate(
      calculatePrice({
        discussionQty: discussion,
        prePostQty: setup,
        contentQty: content,
        markupQty: markups,
        discountQty: discounts,
      }),
    );
  }, [category, subType, quantity, isExclusive, selectedPrep.length]);

  const visibleStandard = showAllStandard
    ? standardQuery.trim()
      ? searchTags(standardQuery).filter(
          (tag) =>
            !TAG_BY_NAME[tag]?.internal &&
            TAG_BY_NAME[tag]?.menuType === "standard",
        )
      : STANDARD_MENU_TAGS
    : Array.from(new Set([...FEATURED_STANDARD_TAGS, ...selectedStandard]));

  const visiblePrep = showAllPrep
    ? prepQuery.trim()
      ? searchTags(prepQuery).filter(
          (tag) =>
            !TAG_BY_NAME[tag]?.internal &&
            TAG_BY_NAME[tag]?.menuType === "prep",
        )
      : PREP_MENU_TAGS
    : Array.from(new Set([...FEATURED_PREP_TAGS, ...selectedPrep]));

  // --- SUBMISSION STATES ---
  if (submitStatus === "custom") {
    return (
      <section>
        <h2>Request Sent!</h2>
        <p>
          Thanks! I’ve added this to my queue. I’ll reach out when I accept it
          with any questions/pricing adjustment, and let you know once it's
          done!
        </p>
        <button className="button" onClick={() => setSubmitStatus("idle")}>
          Back
        </button>
      </section>
    );
  }

  if (submitStatus === "suggestion") {
    return (
      <section>
        <h2>Suggestion Added!</h2>
        <p>
          Thanks for submitting! I use the suggestion box for inspiration when
          deciding what to make next.
        </p>
        <div>
          <Link to="/suggestions" className="button" style={{ height: "auto" }}>
            Vote on other Suggestions
          </Link>
          <div>
            <p>See what I already have with these tags:</p>
            <ClickableTags
              tags={lastSubmittedTags}
              emptyText="No specific tags selected."
            />
          </div>
          <button
            className="button"
            onClick={() => setSubmitStatus("idle")}
          >
            Build Another Request
          </button>
        </div>
      </section>
    );
  }

  // --- MAIN BUILDER RETURN ---
  return (
    <section>
      <h2>Custom Builder</h2>
      <div style={{ width: "90%" }}>
        <TabButton
          active={category === "custom"}
          onClick={() => handleCategoryChange("custom")}
          label="Customs"
          style={{ margin: "auto" }}
        />
        <TabButton
          active={category === "rating"}
          onClick={() => handleCategoryChange("rating")}
          label="Ratings"
          style={{ margin: "auto" }}
        />
        <TabButton
          active={category === "live"}
          onClick={() => handleCategoryChange("live")}
          label="Live"
          style={{ margin: "auto" }}
        />
      </div>
      <br />

      <div style={{ width: "90%" }}>
        <div style={{ width: "100%" }}>
          {category === "custom" && (
            <>
              <SelectionButton
                active={subType === "photo"}
                onClick={() => handleSubTypeChange("photo")}
                label="Photo Set"
                style={{ margin: "auto" }}
              />
              <SelectionButton
                active={subType === "video"}
                onClick={() => handleSubTypeChange("video")}
                label="Video"
                style={{ margin: "auto" }}
              />
              <br />
            </>
          )}
          {category === "rating" && (
            <>
              <SelectionButton
                active={subType === "text"}
                onClick={() => handleSubTypeChange("text")}
                label="Text Rating"
                style={{ margin: "auto" }}
              />
              <SelectionButton
                active={subType === "vid_rating"}
                onClick={() => handleSubTypeChange("vid_rating")}
                label="Video Rating"
                style={{ margin: "auto" }}
              />
            </>
          )}
          {category === "live" && (
            <>
              <SelectionButton
                active={subType === "sexting"}
                onClick={() => handleSubTypeChange("sexting")}
                label="Sexting"
                style={{ margin: "auto" }}
              />
              <SelectionButton
                active={subType === "call"}
                onClick={() => handleSubTypeChange("call")}
                label="Video Call"
                style={{ margin: "auto" }}
              />
            </>
          )}
        </div>
        <br />
      </div>

      <div style={{ display: "block", width: "80%" }}>
        {category !== "rating" && (
          <>
            <div style={{ width: "90%" }}>
              <div style={{ display: "block" }}>
                <span style={{ margin: "auto", width: "30%", textAlign: "left" }}>
                  MINIMUM:{" "}
                  {subType === "photo"
                    ? `${QTY.PHOTO_MIN} ($${picMin})`
                    : subType === "video"
                    ? `${QTY.VIDEO_MIN} ($${vidMin})`
                    : subType === "call"
                    ? `${QTY.CALL_MIN} ($${callMin})`
                    : `${QTY.SEXTING_MIN} ($${sextMin})`}
                </span>
                <input
                  style={{ margin: "auto", width: "15%" }}
                  type="number"
                  min={
                    subType === "photo"
                      ? QTY.PHOTO_MIN
                      : subType === "video"
                      ? QTY.VIDEO_MIN
                      : subType === "call"
                      ? QTY.CALL_MIN
                      : QTY.SEXTING_MIN
                  }
                  max={
                    subType === "photo"
                      ? QTY.PHOTO_MAX
                      : subType === "video"
                      ? QTY.VIDEO_MAX
                      : subType === "call"
                      ? QTY.CALL_MAX
                      : QTY.SEXTING_MAX
                  }
                  step={subType === "sexting" ? 5 : 1}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
                {subType === "photo"
                  ? `pics ($${calculatePrice({
                      discussionQty: QTY.BASE_DISCUSSION,
                      prePostQty:
                        QTY.BASE_SETUP_PIC +
                        Math.max(2, Math.floor((QTY.PHOTO_MAX * 0.5) / 2.5)),
                      contentQty: quantity * 0.5,
                      markupQty: 0,
                    })})`
                  : subType === "video"
                  ? `minutes ($${calculatePrice({
                      discussionQty: QTY.BASE_DISCUSSION,
                      prePostQty: QTY.BASE_SETUP_VID,
                      contentQty: quantity,
                      markupQty: 0,
                    })})`
                  : subType === "call"
                  ? `minutes ($${calculatePrice({
                      discussionQty: QTY.BASE_DISCUSSION,
                      prePostQty: QTY.BASE_SETUP_CALL,
                      contentQty: quantity,
                      markupQty: 1,
                    })})`
                  : `minutes ($${calculatePrice({
                      discussionQty: quantity * 0.5,
                      prePostQty: QTY.BASE_SETUP_SEXT * 0.5,
                      contentQty: quantity * 0.5,
                      markupQty: 0,
                    })})`}
                <span style={{ margin: "auto", width: "30%", textAlign: "right" }}>
                  MAXIMUM:{" "}
                  {subType === "photo"
                    ? `${QTY.PHOTO_MAX} ($${picvanMax})`
                    : subType === "video"
                    ? `${QTY.VIDEO_MAX} ($${vidvanMax})`
                    : subType === "call"
                    ? `${QTY.CALL_MAX} ($${callvanMax})`
                    : `${QTY.SEXTING_MAX} ($${sextvanMax})`}
                </span>
              </div>
              <input
                type="range"
                min={
                  subType === "photo"
                    ? QTY.PHOTO_MIN
                    : subType === "video"
                    ? QTY.VIDEO_MIN
                    : subType === "call"
                    ? QTY.CALL_MIN
                    : QTY.SEXTING_MIN
                }
                max={
                  subType === "photo"
                    ? QTY.PHOTO_MAX
                    : subType === "video"
                    ? QTY.VIDEO_MAX
                    : subType === "call"
                    ? QTY.CALL_MAX
                    : QTY.SEXTING_MAX
                }
                step={subType === "sexting" ? 5 : 1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </div>
            <br />
          </>
        )}
      </div>

      <div style={{ border: "1px white dashed", borderRadius: "5%" }}>
        <h3>
          Select up to {maxKinks} tags to be the focus. ({currentKinksCount}/{maxKinks} selected)
        </h3>
        <p> non selected standard tags may still be included, but its not guarenteed</p>

        <h4>Standard (Free!)</h4>
        {showAllStandard && (
          <div style={{ marginBottom: "8px" }}>
            <input
              type="text"
              value={standardQuery}
              onChange={(e) => setStandardQuery(e.target.value)}
              placeholder="Search standard tags or synonyms..."
              style={{
                width: "90%",
                padding: "6px",
                background: "#222",
                border: "1px solid #444",
                color: "#fff",
              }}
            />
          </div>
        )}
        <div>
          {visibleStandard.map((kink) => (
            <KinkPill
              key={kink}
              label={kink}
              active={selectedStandard.includes(kink)}
              disabled={
                !selectedStandard.includes(kink) &&
                currentKinksCount >= maxKinks
              }
              onClick={() => toggleKink(kink, "standard")}
            />
          ))}
          {showAllStandard && visibleStandard.length === 0 && (
            <p style={{ color: "#aaa" }}>No matching standard tags.</p>
          )}
          <button
            className="button"
            onClick={() => {
              if (showAllStandard) setStandardQuery("");
              setShowAllStandard(!showAllStandard);
            }}
          >
            {showAllStandard
              ? "Hide"
              : `All (${STANDARD_MENU_TAGS.length})...`}
          </button>
        </div>
        <br />

        <h4>
          Extra Set up or Clean up Needed, or not allowed on many adult platforms (+$
          {QTY.EXTRA_PREP_TAG_MINS * (QTY.PREPOST_HOURLY / 60)} each)
        </h4>
        {showAllPrep && (
          <div style={{ marginBottom: "8px" }}>
            <input
              type="text"
              value={prepQuery}
              onChange={(e) => setPrepQuery(e.target.value)}
              placeholder="Search setup/cleanup tags or synonyms..."
              style={{
                width: "90%",
                padding: "6px",
                background: "#222",
                border: "1px solid #444",
                color: "#fff",
              }}
            />
          </div>
        )}
        <div>
          {visiblePrep.map((kink) => (
            <KinkPill
              key={kink}
              label={kink}
              active={selectedPrep.includes(kink)}
              disabled={
                !selectedPrep.includes(kink) && currentKinksCount >= maxKinks
              }
              onClick={() => toggleKink(kink, "prep")}
            />
          ))}
          {showAllPrep && visiblePrep.length === 0 && (
            <p style={{ color: "#aaa" }}>No matching setup/cleanup tags.</p>
          )}
          <button
            className="button"
            onClick={() => {
              if (showAllPrep) setPrepQuery("");
              setShowAllPrep(!showAllPrep);
            }}
          >
            {showAllPrep ? "Hide" : `All (${PREP_MENU_TAGS.length})...`}
          </button>
        </div>

        <div style={{ width: "95%" }}>
          {category === "custom" && (
            <ToggleRow
              label={`Exclusive Content (+${QTY.MARKUP_RATE * 100}% Markup, Name use is free)`}
              active={isExclusive}
              onClick={() => setIsExclusive(!isExclusive)}
            />
          )}
        </div>

        <p>{getDynamicPlaceholder([...selectedStandard, ...selectedPrep])}</p>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="4"
          style={{ width: "95%", backgroundColor: "black", display: "block" }}
        />
      </div>

      <div>
        <p>Est. Total:</p>
        <h2>${estimate.toFixed(0)}</h2>
        <p>*Subject to review and final invoice.</p>
        <br />

        {/* Free Public Suggestion Button (available to everyone) */}
        <button
          className="button"
          disabled={isSubmitting}
          onClick={() => handleAttemptSubmit("suggestion")}
        >
          {isSubmitting
            ? "Submitting Idea..."
            : "Add to Public Suggestion Box (Free)"}
        </button>
        <Link to="/suggestions" className="button" style={{ height: "auto" }}>
          View & Vote on Suggestions
        </Link>
        {submitError && <p className="notice">{submitError}</p>}
        <br />

        {/* Paid Custom Request (requires login) */}
        {/*{isLoggedIn ? (
          <>
            <button
              className="button disabled"
              disabled={true}
              onClick={() => handleAttemptSubmit("custom")}
            >
              {category === "live"
                ? "Join Priority Waitlist"
                : "Request this Custom"}
            </button>
            <br />
            <p className="notice">
              *Paid custom requests are temporarily disabled while I connect the
              new backend!
            </p>
            <br />
          </>
        ) : (
          <div>
            <p>
              Log in or create an account to request a paid custom or vote on
              suggestions!
            </p>
            <br />
            <Link to="/Profile" className="button" style={{ height: "auto" }}>
              Sign In / Register
            </Link>
          </div>
        )}*/}
      </div>
    </section>
  );
}