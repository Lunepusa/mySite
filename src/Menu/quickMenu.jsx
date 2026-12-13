import React from "react";
import dmpreview from "../Images/Preview/dm.jpg";
import customvidpreview from "../Images/Preview/custvid.jpg";
import vidratepreview from "../Images/Preview/vidrate.jpg";
import meetspreview from "src/Images/Preview/Meet.jpg"
import {
  QTY,
  BLURBS,
  picMin,
  picMax,
  vidMin,
  vidMax,
  txtRating,
  vidRating,
  chatting,
  sextMin,
  sextMax,
  callMin,
  callMax,
} from "./pricing.jsx";
import Collapse from "src/Utility/Collapse.jsx"

export function QuickMenu() {
  return (
    <section>
      <h1>Menu</h1>
      <p>{BLURBS.INTRO}</p>

      {/* ITEM 1: CUSTOMS */}
      <div style={{ border: "1px dashed white", padding: "1%", width: "98%", display: "block", marginBottom: "2%" }}>
        <img
          style={{ width: "30%", height: "auto", display: "inline-block", verticalAlign: "top" }}
          src={customvidpreview}
          alt="Customs Preview"
        />
        <div style={{ margin: "0%", padding: "0%", width: "68%", display: "inline-block", verticalAlign: "top" }}>
          <header-div style={{ display: "block", width: "100%" }}>
            <h3 style={{ textAlign: "left", width: "30%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
              Customs
            </h3>
            <h4 style={{ textAlign: "right", width: "65%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
              pics:${picMin} - ${picMax}+ ({QTY.PHOTO_MIN}-{QTY.PHOTO_MAX} pics)
              <br /> vids: ${vidMin} - ${vidMax}+ ({QTY.VIDEO_MIN}-{QTY.VIDEO_MAX} mins )
            </h4>
          </header-div>
          <p style={{ margin: "0%", paddingTop: "1%" }}>{BLURBS.CUSTOMS}</p>
        </div>
      </div>

      {/* ITEM 2: RATINGS */}
      <div style={{ border: "1px dashed white", padding: "1%", width: "98%", display: "block", marginBottom: "2%" }}>
        <div style={{ width: "68%", margin: "0%", padding: "0%", display: "inline-block", verticalAlign: "top" }}>
          <header-div style={{ display: "block", width: "100%" }}>
            <h3 style={{ textAlign: "left", width: "30%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
              Ratings
            </h3>
            <h4 style={{ textAlign: "right", width: "65%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
              text: ${txtRating}
              <br /> vid: ${vidRating}
            </h4>
          </header-div>
          <p style={{ margin: "0%", paddingTop: "1%" }}>{BLURBS.RATING}</p>
          <header-div style={{ display: "block", width: "100%" }}>
            <h3 style={{ textAlign: "left", width: "40%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
              Casual Chatting
            </h3>
            <h4 style={{ textAlign: "right", width: "55%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
              ${chatting} per Reply
            </h4>
          </header-div>
          <p style={{ margin: "0%", paddingTop: "1%" }}>{BLURBS.CHATTING}</p>
        </div>
        <img
          src={dmpreview}
          alt="Ratings Preview"
          style={{ width: "30%", height: "auto", display: "inline-block", verticalAlign: "top" }}
        />
      </div>

      {/* ITEM 3: LIVE */}
      <div style={{ border: "1px dashed white", padding: "1%", width: "98%", display: "block" }}>
        <img
          style={{ width: "30%", height: "auto", display: "inline-block", verticalAlign: "top" }}
          src={vidratepreview}
          alt="Live Preview"
        />
        <div style={{ width: "68%", margin: "0%", padding: "0%", display: "inline-block", verticalAlign: "top" }}>
          <header-div style={{ display: "block", width: "100%" }}>
            <h3 style={{ textAlign: "left", width: "20%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
              Live
            </h3>
            <h4 style={{ textAlign: "right", width: "75%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
              sexting: ${sextMin}-${sextMax}+ ({QTY.SEXTING_MIN} - {QTY.SEXTING_MAX} mins)
              <br /> calls: ${callMin}-${callMax}+ ({QTY.CALL_MIN} - {QTY.CALL_MAX} mins)
            </h4>
          </header-div>
          <p style={{ margin: "0%", paddingTop: "1%" }}>{BLURBS.LIVE}</p>
        </div>
      </div>

      {/* ITEM 3: IRL */}
      <div style={{ border: "1px dashed white", padding: "1%", width: "98%", display: "block" }}>
       <Collapse    trigger={
      <div style={{ width: "100%", display: "block" }}>
        <h3 style={{ textAlign: "left", width: "40%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
          Calgary Meets
        </h3>
        <h4 style={{ textAlign: "right", width: "58%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
          $400 first hr +$200 each hr after
        </h4>
      </div>
    }
  >
    <div style={{ width: "68%", margin: "0%", padding: "0%", display: "inline-block", verticalAlign: "top" }}>
      <header-div style={{ display: "block", width: "100%" }}>
        <h3 style={{ textAlign: "left", width: "45%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
          Calgary Meets in Thorncliffe
        </h3>
        <h4 style={{ textAlign: "right", width: "53%", display: "inline-block", margin: "0%", verticalAlign: "top" }}>
          $400 for the first hour, $200 for each hour after that
        </h4>
      </header-div>
      <p style={{ margin: "0%", paddingTop: "1%", whiteSpace: "pre-line" }}>
        {BLURBS.MEETS}
      </p>
      <a
        href="https://tryst.link/escort/lunepusa"
        target="_blank"
        style={{ marginTop: "1%" }}
      >
        Full Details on Tryst
      </a>
    </div>
    <img
      style={{ width: "30%", height: "auto", display: "inline-block", verticalAlign: "top", marginLeft: "2%" }}
      src={meetspreview}
      alt="Calgary Meets Preview"
    />
  </Collapse>
</div>
    </section>
  );
}