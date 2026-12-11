import React, { useState } from 'react';
import { useAuth, R2_PUBLIC_URL } from "../../Profile/Auth.jsx";
import { TagSelect, ClickableTags } from "../Tag/tags.jsx";
import { getTagsArray } from "../Tag/getTagsArray.jsx";

export const MediaItem = ({ 
    item, multiSelectMode = false, selectedItems, setSelectedItems, openFullscreen, 
    editingItem, saveEdit, setEditingItem, tempTags, setTempTags,
    forceAccess = false
}) => {
    const { hasAccessForDate } = useAuth();
    const [showTags, setShowTags] = useState(false);

    const itemTags = getTagsArray(item.tags);
    const hasAccess = forceAccess || hasAccessForDate(item.date || "Unknown");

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

                {/* Corner pill only shows when NOT in multiSelectMode */}
                {!multiSelectMode && editingItem !== item.key && itemTags.length > 0 && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowTags(prev => !prev);
                        }}
                        style={{
                            position: "absolute",
                            bottom: "4px",
                            right: "4px",
                            background: showTags ? "#fff" : "rgba(0, 0, 0, 0.78)",
                            color: showTags ? "#000" : "#fff",
                            border: "1px dashed #ccc",
                            borderRadius: "6px",
                            padding: "1px 5px",
                            fontSize: "0.7rem",
                            lineHeight: 1.2,
                            cursor: "pointer",
                            zIndex: 2
                        }}
                    >
                        {showTags ? "✕" : `Show ${itemTags.length} tags`}
                    </button>
                )}
            </div>

            {/* Floating tag popover only shows in normal browsing mode */}
            {showTags && !multiSelectMode && editingItem !== item.key && (
                <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        marginTop: "4px",
                        width: "210px",
                        maxWidth: "85vw",
                        background: "#111",
                        border: "1px dashed #fff",
                        borderRadius: "8px",
                        padding: "6px",
                        textAlign: "left",
                        zIndex: 30,
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.85)"
                    }}
                >
                    <ClickableTags tags={item.tags} />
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