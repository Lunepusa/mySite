import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth, apiFetch, R2_PUBLIC_URL } from "src/Profile/Auth.jsx";
import { ClickableTags } from "src/Lounge/Tag/tags.jsx";
import { getTagsArray } from "src/Lounge/Tag/getTagsArray.jsx";
import { TagSuggester } from "src/Lounge/Tag/TagSuggester.jsx";

export const Fullscreen = ({ item, media, closeFullscreen, goPrev, goNext }) => {
    const { isAdmin, user, hasAccessForDate } = useAuth();
    const [showTags, setShowTags] = useState(false);

    const closeFullscreenRef = useRef(closeFullscreen);
    const pushedHistoryRef = useRef(false);
    const isClosingRef = useRef(false);

    // Keep the latest closeFullscreen without re-running the history effect
    useEffect(() => {
        closeFullscreenRef.current = closeFullscreen;
    }, [closeFullscreen]);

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

    return (
        <div
            style={{ position: "fixed", top: 0, left: 0, width: "100dvw", height: "100dvh", background: "rgba(0,0,0,0.95)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
            onClick={handleUiClose}
        >
            {/* Top-left tag toggle button */}
            {itemTags.length > 0 && (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        setShowTags(prev => !prev);
                    }}
                    style={{
                        position: "absolute",
                        left: "2%",
                        top: "2%",
                        background: showTags ? "#fff" : "rgba(0, 0, 0, 0.8)",
                        color: showTags ? "#000" : "#7abdff",
                        border: "1px dashed #fff",
                        borderRadius: "8px",
                        padding: "4px 10px",
                        fontSize: "0.95rem",
                        cursor: "pointer",
                        zIndex: 20
                    }}
                >
                    {showTags ? "Hide Tags ✕" : `Show ${itemTags.length} tags`}
                </button>
            )}

            {/* Collapsible tag drawer */}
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
                        top: "calc(2% + 40px)",
                        maxWidth: "25vw",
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

            <div
                style={{ position: "absolute", right: "2%", top: "2%", fontSize: "3em", color: "#fff", cursor: "pointer", zIndex: "10" }}
                onClick={(e) => {
                    e.stopPropagation();
                    handleUiClose();
                }}
            >
                x
            </div>
            
            {currentIndex > 0 && (
                <div
                    style={{ position: "absolute", left: "2%", fontSize: "5em", color: "#fff", cursor: "pointer", zIndex: "10" }}
                    onClick={e => {
                        e.stopPropagation();
                        goPrev();
                    }}
                >
                    ‹-
                </div>
            )}

            <div style={{ maxWidth: "100%", maxHeight: "100%" }} onContextMenu={e => e.preventDefault()}>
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
                            style={{ maxWidth: "100%", maxHeight: "100dvh", width: "auto", height: "auto", objectFit: "contain", background: "#000" }}
                        />
                    ) : (
                        <img
                            onClick={e => e.stopPropagation()}
                            src={`${R2_PUBLIC_URL}/cdn-cgi/image/quality=85,format=auto,blur=50/${item.key.replace(/\.[^/.]+$/, "")}_thumb.jpg`}
                            alt="Preview restricted"
                            style={{ maxWidth: "100%", maxHeight: "100dvh", width: "auto", height: "auto", objectFit: "contain", background: "#000" }}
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
                        style={{ maxWidth: "100%", maxHeight: "100dvh", width: "auto", height: "auto", objectFit: "contain", background: "#000" }}
                    />
                )}
            </div>

            {currentIndex < media.length - 1 && (
                <div
                    style={{ position: "absolute", right: "2%", fontSize: "5em", color: "#fff", cursor: "pointer", zIndex: "10" }}
                    onClick={e => {
                        e.stopPropagation();
                        goNext();
                    }}
                >
                    -›
                </div>
            )}
        </div>
    );
};
