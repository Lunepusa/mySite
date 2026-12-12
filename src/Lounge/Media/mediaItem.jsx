import React, { useState, useEffect, useRef } from 'react';
import { useAuth, R2_PUBLIC_URL } from "../../Profile/Auth.jsx";
import { TagSelect, ClickableTags } from "../Tag/tags.jsx";
import { getTagsArray } from "../Tag/getTagsArray.jsx";
import { TagSuggester } from "../Tag/TagSuggester.jsx";

export const MediaItem = ({ 
    item, multiSelectMode = false, selectedItems, setSelectedItems, openFullscreen, 
    editingItem, saveEdit, setEditingItem, tempTags, setTempTags,
    forceAccess = false
}) => {
    const { hasAccessForDate } = useAuth();
    const [showTags, setShowTags] = useState(false);
    const [alignRight, setAlignRight] = useState(false);
    const popoverRef = useRef(null);
    const buttonRef = useRef(null);

    const itemTags = getTagsArray(item.tags);
    const hasAccess = forceAccess || hasAccessForDate(item.date || "Unknown");

    // Close on any click outside this popover/button (capture phase catches clicks even if another button stops propagation)
    useEffect(() => {
        if (!showTags) return;

        const handleClickOutside = (e) => {
            if (
                popoverRef.current &&
                !popoverRef.current.contains(e.target) &&
                buttonRef.current &&
                !buttonRef.current.contains(e.target)
            ) {
                setShowTags(false);
            }
        };

        document.addEventListener("click", handleClickOutside, true);
        return () => document.removeEventListener("click", handleClickOutside, true);
    }, [showTags]);

    const thumbnail = item.isVideo 
        ? `${R2_PUBLIC_URL}/cdn-cgi/image/width=250,quality=80,format=auto/${item.key.replace(/\.[^/.]+$/, "")}_thumb.jpg`
        : `${R2_PUBLIC_URL}/cdn-cgi/image/width=250,quality=80,format=auto/${item.key}`;
    
    const cloudflareUrl = !hasAccess 
        ? thumbnail.replace("format=auto/", "format=auto,blur=20/") 
        : thumbnail;

    return (
        <div 
            onContextMenu={(e) => e.preventDefault()}
            style={{
                display: "inline-block",
                verticalAlign: "top",
                margin: "0 3px 6px 3px",
                cursor: "pointer",
                position: "relative",
                border: multiSelectMode && selectedItems?.has(item.key) ? "3px solid yellow" : "none"
            }}
        >
            {/* Thumbnail container */}
            <div
                style={{
                    display: "block",
                    textAlign: "center",
                    minHeight: "100px",
                    height: "150px",
                    maxHeight: "20dvh",
                    width: "fit-content",
                    background: "#000",
                    borderRadius: "12px",
                    overflow: "hidden",
                    position: "relative",
                    border: "1px white solid"
                }}
                onClick={() => {
                    if (multiSelectMode) {
                        setSelectedItems(prev => {
                            const next = new Set(prev);
                            next.has(item.key) ? next.delete(item.key) : next.add(item.key);
                            return next;
                        });
                    } else {
                        openFullscreen(item);
                    }
                }}
            >
                <img
                    src={cloudflareUrl}
                    alt={item.caption}
                    style={{ display: "block", height: "100%", width: "auto", objectFit: "contain" }}
                />

                {item.isVideo && (
                    <div
                        style={{
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            background: "rgba(0,0,0,0.5)",
                            borderRadius: "50%",
                            height: "30%",
                            width: "auto",
                            aspectRatio: "1/1",
                            pointerEvents: "none"
                        }}
                    >
                        <span style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", color: "#fff" }}>
                            {hasAccess ? "▶" : "🔒"}
                        </span>
                    </div>
                )}

                {/* Corner pill to toggle tags */}
                {!multiSelectMode && editingItem !== item.key && itemTags.length > 0 && (
                    <button
                        ref={buttonRef}
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            const rect = e.currentTarget.getBoundingClientRect();
                            setAlignRight(rect.left > window.innerWidth / 2);
                            setShowTags(prev => !prev);
                        }}
                        style={{
                            position: "absolute",
                            bottom: "4px",
                            right: "4px",
                            background: showTags ? "#fff" : "rgba(0, 0, 0, 0.85)",
                            color: showTags ? "#000" : "#7abdff",
                            border: "1px dashed #fff",
                            borderRadius: "6px",
                            padding: "1px 6px",
                            fontSize: "0.75rem",
                            fontFamily: "inherit",
                            lineHeight: "1.1",
                            cursor: "pointer",
                            zIndex: 2
                        }}
                    >
                        {showTags ? "X" : `Show ${itemTags.length} tags`}
                    </button>
                )}
            </div>

            {/* Dynamic-width floating tag popover */}
            {showTags && !multiSelectMode && editingItem !== item.key && (
                <div
                    ref={popoverRef}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                        position: "absolute",
                        top: "100%",
                        ...(alignRight ? { right: 0 } : { left: 0 }),
                        marginTop: "3px",
                        width: "100%",
                        MinWidth: "min-content",
                        boxSizing: "border-box",
                        background: "#111",
                        border: "1px dashed #fff",
                        borderRadius: "8px",
                        padding: "4px",
                        lineHeight: "1.1",
                        textAlign: "left",
                        zIndex: 30,
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.85)"
                    }}
                >
                    <ClickableTags tags={item.tags} />
                    <TagSuggester objectKey={item.key} />
                </div>
            )}

            {/* In-flow below-thumbnail tags during multiSelectMode or single-item edit */}
            {(editingItem === item.key || multiSelectMode) && (
                <div style={{ display: "block", position: "static", textAlign: "center", marginTop: "4px" }}>
                    {editingItem === item.key ? (
                        <>
                            <TagSelect selected={tempTags} onChange={setTempTags} />
                            <button onClick={saveEdit}>Save</button>
                            <button onClick={() => setEditingItem(null)}>Cancel</button>
                        </>
                    ) : (
                        <p style={{ margin: "2px auto", fontSize: "0.8rem", color: "#ccc", maxWidth: "150px", wordBreak: "break-word" }}>
                            {itemTags.length > 0 ? itemTags.join(", ") : "no tags"}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default MediaItem;