import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useAuth, apiFetch } from "../Profile/Auth.jsx";
import { galleryHeader } from "./Lounge/Media/galleryHeader.jsx";
import { updateMedia } from "./Lounge/Media/updateMedia.jsx";
import { fullscreen } from "./Lounge/Media/fullscreen.jsx";
import { dayHeader } from "./Lounge/Media/dayHeader.jsx";
import { mediaItem } from "./Lounge/Media/mediaItem.jsx";
import { mediaGroups } from "./Lounge/Media/mediaGroups.jsx"; 
import { sortDates } from "./Lounge/Media/sortDates.jsx";

const gallery = () => {
    // Gallery.jsx now only needs isAdmin to decide whether to show the Admin bar!
    const { isAdmin } = useAuth();

src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
src/App.jsx:
  14    useAnalytics,
  15: } from "src/Utility/Utility.jsx";
  16  import { Routes, Route, useLocation, Navigate } from "react-router-dom";

src/ErrorUI.jsx:
  2  import React, { useEffect, useState } from 'react';
  3: import { useAuth } from 'src/Profile/Auth.jsx';
  4  import { apiError, browserError } from './Error.js';

src/FAQ.jsx:
  4  import "./styles.css";
  5: import Collapse from "src/Utility/Utility.jsx";
  6: import { LocalTimeSchedule } from "src/Utility/Utility.jsx";
  7  

src/index.js:
  4  import { BrowserRouter } from "react-router-dom";
  5: import { AnalyticsProvider } from "src/Utility/Utility.jsx";
  6  

src/Links.jsx:
  3  import { useLocation } from "react-router-dom";
  4: import { trackOnClick, useAnalytics, handlerightclick } from "src/Utility/Utility.jsx";
  5: import Collapse from "src/Utility/Utility.jsx";
  6  

src/Menu.jsx:
   2  import "./styles.css"; // Your global styles untouched
   3: import Collapse from "src/Utility/Utility.jsx";
   4  import loungepreview from "./Images/Preview/lounge.jpg";

  16  import sextpreview from "./Images/Preview/sext.jpg";
  17: import { SpendFromWallet } from "src/Utility/Utility.jsx";
  18  import { useAuth, apiFetch, Login } from "./Auth";

src/ShareView.jsx:
  2  import { useParams } from "react-router-dom";
  3: import { useAuth, apiFetch, Login, R2_PUBLIC_URL} from "src/Profile/Auth.jsx";
  4: import { ClickableTags } from "src/Lounge/Tag/tags.jsx"; // assuming this is where ClickableTags lives
  5  

src/shh.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4: import PaymentChecker from "src/Profile/Profile.jsx"
  5  

src/WIP.jsx:
  2  import "./styles.css";
  3: import Collapse from "src/Utility/Utility.jsx";
  4  

src/Lounge/gallery.jsx:
  2  import { useAuth, apiFetch } from "../Profile/Auth.jsx";
  3: import { galleryHeader } from "src/Lounge/Media/galleryHeader.jsx";
  4: import { updateMedia } from "src/Lounge/Media/updateMedia.jsx";
  5: import { fullscreen } from "src/Lounge/Media/fullscreen.jsx";
  6: import { dayHeader } from "src/Lounge/Media/dayHeader.jsx";
  7: import { mediaItem } from "src/Lounge/Media/mediaItem.jsx";
  8: import { mediaGroups } from "src/Lounge/Media/mediaGroups.jsx"; 
  9: import { sortDates } from "src/Lounge/Media/sortDates.jsx";
  10  

src/Lounge/Lounge.jsx:
  4  import Upload from "./Media/upload.jsx";
  5: import gallery from "src/Lounge/gallery.jsx";
    // --- State ---
    const [media, setMedia] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [fullscreenItem, setFullscreenItem] = useState(null);
    const [searchInput, setSearchInput] = useState("");
    const [activeSearchQuery, setActiveSearchQuery] = useState("");
    const [displayedQuery, setDisplayedQuery] = useState("");
    const [multiSelectMode, setMultiSelectMode] = useState(false);
    const [selectedItems, setSelectedItems] = useState(() => new Set());
    
    // --- Refs ---
    const offsetRef = useRef(0);
    const loadingRef = useRef(false);
    const hasMoreRef = useRef(true);
    const loadMoreButtonRef = useRef(null);

    // --- Derived Data ---
    const groups = useMemo(() => mediaGroups(media), [media]);
    const sortedDates = useMemo(() => sortDates(groups), [groups]);

    // --- Core Logic ---
    const loadMoreGroups = useCallback(async (targetOffset, queryToUse, ignoreChecks = false) => {
        if (!ignoreChecks && (loadingRef.current || !hasMoreRef.current)) return;

        loadingRef.current = true;
        setLoading(true);

        try {
            const params = new URLSearchParams({
                offset: targetOffset.toString(),
                limit: "50"
            });
            if (queryToUse?.trim()) params.append("q", queryToUse);

            const res = await apiFetch(`/media?${params.toString()}`);
            const data = await res.json();

            hasMoreRef.current = data.media.length === 50;
            offsetRef.current = targetOffset + data.media.length;

            setMedia(prev => targetOffset === 0 ? data.media : [...prev, ...data.media]);
            setHasMore(hasMoreRef.current);
        } catch (err) {
            console.error("Load error:", err);
        } finally {
            loadingRef.current = false;
            setLoading(false);
        }
    }, [activeSearchQuery]);

    const handleClearSearch = () => {
        setSearchInput("");
        setActiveSearchQuery("");
        setDisplayedQuery("");
        setMedia([]);
        offsetRef.current = 0;
        hasMoreRef.current = true;
        setHasMore(true);
        loadMoreGroups(0, "", true);
        window.history.pushState(null, "", window.location.pathname);
    };

    const triggerSearch = (normalizedQuery) => {
        setActiveSearchQuery(normalizedQuery);
        setDisplayedQuery(normalizedQuery || "(no terms)");
        setMedia([]);
        offsetRef.current = 0;
        hasMoreRef.current = true;
        setHasMore(true);
        loadMoreGroups(0, normalizedQuery, true);
        
        if (normalizedQuery) {
            window.history.pushState(null, "", `#${encodeURIComponent(normalizedQuery)}`);
        } else {
            window.history.pushState(null, "", window.location.pathname);
        }
    };

    // Fullscreen Navigation
    const openFullscreen = (item) => setFullscreenItem(item);
    const closeFullscreen = () => setFullscreenItem(null);
    const goNext = () => {
        const idx = media.findIndex(m => m.key === fullscreenItem.key);
        if (idx < media.length - 1) setFullscreenItem(media[idx + 1]);
    };
    const goPrev = () => {
        const idx = media.findIndex(m => m.key === fullscreenItem.key);
        if (idx > 0) setFullscreenItem(media[idx - 1]);
    };

    // Initial Load / Hash handling
    useEffect(() => {
        // Safe initial load since loadMoreGroups handles its own limits
        loadMoreGroups(0, "", true);
    }, [loadMoreGroups]);

    return (
        <>
            <galleryHeader 
                searchInput={searchInput}
                setSearchInput={setSearchInput}
                activeSearchQuery={activeSearchQuery}
                displayedQuery={displayedQuery}
                triggerSearch={triggerSearch}
                handleClearSearch={handleClearSearch}
            />

            {!!isAdmin && (
                <updateMedia 
                    media={media}
                    setMedia={setMedia}
                    multiSelectMode={multiSelectMode}
                    setMultiSelectMode={setMultiSelectMode}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                />
            )}

            {fullscreenItem && (
                <fullscreen 
                    item={fullscreenItem}
                    media={media}
                    closeFullscreen={closeFullscreen}
                    goPrev={goPrev}
                    goNext={goNext}
                />
            )}

            <div style={{ padding: "2px", maxWidth: "90%", margin: "0 auto" }}>
                {sortedDates.map(date => {
                    const { items } = groups[date];
                    return (
                        <div key={date} style={{ marginBottom: "5px", border: "1px dashed white", width: "fit-content", maxWidth: "90%" }}>
                            
                            <dayHeader 
                                date={date} 
                                items={items} 
                                caption={items[0]?.caption} 
                                media={media}
                                setMedia={setMedia}
                            />
                            
                            <div style={{ textAlign: "center" }}>
                                {items.sort((a,b) => {
                                    const getT = k => k.split("/").pop().split("_")[1]?.split(".")[0] || "0";
                                    return getT(b.key).localeCompare(getT(a.key));
                                }).map(item => (
                                    <mediaItem 
                                        key={item.key} 
                                        item={item}
                                        multiSelectMode={multiSelectMode}
                                        selectedItems={selectedItems}
                                        setSelectedItems={setSelectedItems}
                                        openFullscreen={openFullscreen}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}

                {hasMore && (
                    <div ref={loadMoreButtonRef} style={{ width: "100%" }}>
                        <button 
                            onClick={() => loadMoreGroups(offsetRef.current, activeSearchQuery)}
                            disabled={loading}
                            style={{ display: "block", margin: "10px auto", padding: "2px 5px", fontSize: "1.1em" }}
                        >
                            {loading ? "Loading..." : "Load More"}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

export default gallery;