import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, apiFetch, R2_PUBLIC_URL } from "src/Profile/Auth.jsx";
import { ClickableTags } from "src/Lounge/Tag/tags.jsx";
import { getTagsArray } from "src/Lounge/Tag/getTagsArray.jsx";
import { TagSuggester } from "src/Lounge/Tag/TagSuggester.jsx";

export const Fullscreen = ({ item, media, closeFullscreen, goPrev, goNext }) => {
    const { isAdmin, user, hasAccessForDate } = useAuth();
    const navigate = useNavigate();
    const [showTags, setShowTags] = useState(false);
    const [topBarHeight, setTopBarHeight] = useState(0);

    const topBarRef = useRef(null);
    const closeFullscreenRef = useRef(closeFullscreen);
    const pushedHistoryRef = useRef(false);
    const isClosingRef = useRef(false);

    // Keep the latest closeFullscreen without re-running the history effect
    useEffect(() => {
        closeFullscreenRef.current = closeFullscreen;
    }, [closeFullscreen]);

    // Dynamically measure the top bar so we never have to hardcode its height
    useLayoutEffect(() => {
        const el = topBarRef.current;
        if (!el) return;

        const updateHeight = () => {
            setTopBarHeight(Math.ceil(el.getBoundingClientRect().height));
        };

        updateHeight();

        if (typeof ResizeObserver !== "undefined") {
            const observer = new ResizeObserver(updateHeight);
            observer.observe(el);
            return () => observer.disconnect();
        }

        window.addEventListener("resize", updateHeight);
        return () => window.removeEventListener("resize", updateHeight);
    }, []);

    // Push exactly ONE history entry when Fullscreen mounts
    useEffect(() => {
        isClosingRef.current = false;

        try {
            if (!window.history.state?.fullscreenOpen) {
                window.history.pushState(
                    { ...window.history.state, fullscreenOpen: true },
                    "",
                    window.location.href
                );
            }
            pushedHistoryRef.current = true;
        } catch (err) {
            pushedHistoryRef.current = false;
        }

        const handlePopState = () => {
            pushedHistoryRef.current = false;
            isClosingRef.current = true;
            closeFullscreenRef.current();
        };

        window.addEventListener("popstate", handlePopState);

        return () => {
            window.removeEventListener("popstate", handlePopState);
        };
    }, []);

    // Used for UI closes ('x' button and backdrop)
    const handleUiClose = useCallback(() => {
        if (isClosingRef.current) return;
        isClosingRef.current = true;

        if (pushedHistoryRef.current && window.history.state?.fullscreenOpen) {
            pushedHistoryRef.current = false;
            // Let popstate fire closeFullscreenRef.current() so history and UI stay in sync
            window.history.back();
        } else {
            closeFullscreenRef.current();
        }
    }, []);

    const currentIndex = media.findIndex(m => m.key === item.key);
    const hasAccess = hasAccessForDate(item.date);
    const itemTags = getTagsArray(item.tags);
    const cleanDate = item.date ? String(item.date).replace(".0", "") : "";

    const handleDateLinkClick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        const oldURL = window.location.href;
        const wasOnLounge = window.location.pathname.toLowerCase() === "/lounge";
        const shouldReplace =
            pushedHistoryRef.current && Boolean(window.history.state?.fullscreenOpen);

        isClosingRef.current = true;
        pushedHistoryRef.current = false;
        closeFullscreenRef.current();

        const target = `/lounge#${encodeURIComponent(cleanDate)}`;
        navigate(target, { replace: shouldReplace });

        if (wasOnLounge) {
            window.dispatchEvent(
                new HashChangeEvent("hashchange", {
                    oldURL,
                    newURL: window.location.href
                })
            );
        }
    };

    const handleMediaShareCopy = async (e) => {
        if (!isAdmin) return;
        e.preventDefault();
        try {
            const res = await apiFetch("/generate-share-token", {
                method: "POST",
                body: JSON.stringify({ target_type: "media", target_value: item.key })
            });
            const data = await res.json();
            if (data.success) {
                navigator.clipboard.writeText(data.link);
                console.log("Media share link copied:", data.link);
            }
        } catch (err) {
            console.error("Media share copy error:", err);
        }
    };

    const mediaStyle = {
        display: "block",
        margin: "0 auto",
        maxWidth: "100%",
        maxHeight: `calc(100dvh - ${topBarHeight}px)`,
        width: "auto",
        height: "auto",
        objectFit: "contain",
        background: "#000"
    };

    return (
        <div
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100dvw",
                height: "100dvh",
                display: "block",
                overflow: "hidden",
                background: "rgba(0,0,0,0.95)",
                zIndex: 1000
            }}
            onClick={handleUiClose}
        >
            {/* Centered wrapper holding both block divs so the bar hugs the top of the media */}
            <div
                style={{
                    display: "block",
                    position: "absolute",
                    top: "50%",
                    left: 0,
                    transform: "translateY(-50%)",
                    width: "100%",
                    maxHeight: "100dvh"
                }}
            >
                {/* Top block div: sizes automatically to whatever is inside it */}
                <div
                    ref={topBarRef}
                    style={{
                        display: "block",
                        position: "relative",
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "4px 1%",
                        paddingRight: "2.5rem",
                        textAlign: "left",
                        zIndex: 20
                    }}
                >
                    {itemTags.length > 0 && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowTags(prev => !prev);
                            }}
                            style={{
                                display: "inline-block",
                                verticalAlign: "middle",
                                lineHeight: "normal",
                                marginRight: "12px",
                                background: showTags ? "#fff" : "rgba(0, 0, 0, 0.8)",
                                color: showTags ? "#000" : "#7abdff",
                                border: "1px dashed #fff",
                                borderRadius: "8px",
                                padding: "4px 10px",
                                fontSize: "0.95rem",
                                cursor: "pointer"
                            }}
                        >
                            {showTags ? "Hide Tags ✕" : `Show ${itemTags.length} tags`}
                        </button>
                    )}

                    {cleanDate && (
                        <a
                            href={`/lounge#${encodeURIComponent(cleanDate)}`}
                            onClick={handleDateLinkClick}
                            style={{
                                display: "inline-block",
                                verticalAlign: "middle",
                                lineHeight: "normal",
                                height: "auto",
                                color: "#7abdff",
                                textDecoration: "none",
                                fontSize: "0.95rem"
                            }}
                        >
                            Lunepusa.com/Lounge#{cleanDate}
                        </a>
                    )}

                    <div
                        style={{
                            position: "absolute",
                            right: "1%",
                            top: "50%",
                            transform: "translateY(-50%)",
                            fontSize: "1.4rem",
                            lineHeight: 1,
                            color: "#fff",
                            cursor: "pointer",
                            padding: "0.25rem 0.5rem"
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleUiClose();
                        }}
                    >
                        x
                    </div>

                    {/* Collapsible tag drawer anchored directly under the top block */}
                    {showTags && itemTags.length > 0 && (
                        <div
                            onClick={(e) => e.stopPropagation()}
                            onClickCapture={(e) => {
                                if (e.target.closest("a")) {
                                    isClosingRef.current = true;
                                    pushedHistoryRef.current = false;
                                    closeFullscreenRef.current();
                                }
                            }}
                            style={{
                                position: "absolute",
                                left: "2%",
                                top: "100%",
                                marginTop: "4px",
                                maxWidth: "50vw",
                                minWidth: "min-content",
                                maxHeight: "55dvh",
                                overflowY: "auto",
                                background: "rgba(17, 17, 17, 0.95)",
                                border: "1px dashed #fff",
                                borderRadius: "8px",
                                padding: "8px",
                                textAlign: "left",
                                zIndex: 20,
                                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.9)"
                            }}
                        >
                            <ClickableTags tags={item.tags} />
                            <TagSuggester objectKey={item.key} />
                        </div>
                    )}
                </div>

                {/* Bottom block div: hugs the media directly beneath the top bar */}
                <div
                    style={{
                        display: "block",
                        position: "relative",
                        width: "100%",
                        textAlign: "center",
                        zIndex: 1
                    }}
                >
                    {currentIndex > 0 && (
                        <div
                            style={{
                                position: "absolute",
                                left: "2%",
                                top: "50%",
                                transform: "translateY(-50%)",
                                fontSize: "5em",
                                color: "#fff",
                                cursor: "pointer",
                                zIndex: 10
                            }}
                            onClick={e => {
                                e.stopPropagation();
                                goPrev();
                            }}
                        >
                            ‹-
                        </div>
                    )}

                    <div
                        style={{
                            display: "block",
                            width: "100%"
                        }}
                        onContextMenu={e => e.preventDefault()}
                    >
                        {item.isVideo ? (
                            hasAccess ? (
                                <video
                                    onClick={e => e.stopPropagation()}
                                    src={`${R2_PUBLIC_URL}/${item.key}`}
                                    controls autoPlay loop muted controlsList="nodownload"
                                    onContextMenu={e => {
                                        e.preventDefault();
                                        if (user?.username?.toLowerCase() === "lunepusa") handleMediaShareCopy(e);
                                    }}
                                    style={mediaStyle}
                                />
                            ) : (
                                <img
                                    onClick={e => e.stopPropagation()}
                                    src={`${R2_PUBLIC_URL}/cdn-cgi/image/quality=85,format=auto,blur=50/${item.key.replace(/\.[^/.]+$/, "")}_thumb.jpg`}
                                    alt="Preview restricted"
                                    style={mediaStyle}
                                />
                            )
                        ) : (
                            <img
                                onClick={e => e.stopPropagation()}
                                src={hasAccess ? `${R2_PUBLIC_URL}/${item.key}` : `${R2_PUBLIC_URL}/cdn-cgi/image/quality=85,format=auto,blur=200/${item.key}`}
                                alt=""
                                onContextMenu={e => {
                                    e.preventDefault();
                                    if (user?.username?.toLowerCase() === "lunepusa") handleMediaShareCopy(e);
                                }}
                                style={mediaStyle}
                            />
                        )}
                    </div>

                    {currentIndex < media.length - 1 && (
                        <div
                            style={{
                                position: "absolute",
                                right: "2%",
                                top: "50%",
                                transform: "translateY(-50%)",
                                fontSize: "5em",
                                color: "#fff",
                                cursor: "pointer",
                                zIndex: 10
                            }}
                            onClick={e => {
                                e.stopPropagation();
                                goNext();
                            }}
                        >
                            -›
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
