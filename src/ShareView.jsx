import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth, apiFetch, Login, R2_PUBLIC_URL } from "./Profile/Auth.jsx";
import { MediaItem } from "./Lounge/Media/mediaItem.jsx";

const ShareView = () => {
  const { token } = useParams();
  const { isLoggedIn, user } = useAuth();

  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fullscreenItem, setFullscreenItem] = useState(null);
  const [isDateShare, setIsDateShare] = useState(false);

  const [sharedCaption, setSharedCaption] = useState("");
  const [sharedDate, setSharedDate] = useState("");

  useEffect(() => {
    const loadShared = async () => {
      try {
        setLoading(true);
        const res = await apiFetch(`/share/${token}`);
        if (!res.ok) throw new Error("Invalid share link");

        const data = await res.json();
        const items = data.media || [];
        if (data.date) {
          setIsDateShare(true);
        }

        setMedia(items);

        if (items.length > 0) {
          setSharedCaption(items[0].caption || "");
          setSharedDate(items[0].date || "Unknown");
        }
      } catch (err) {
        setError(err.message || "Failed to load shared content");
      } finally {
        setLoading(false);
      }
    };

    loadShared();
  }, [token, isLoggedIn]);

  const openFullscreen = (item) => setFullscreenItem(item);
  const closeFullscreen = () => setFullscreenItem(null);

  const goNext = () => {
    if (fullscreenItem) {
      const currentIndex = media.findIndex((m) => m.key === fullscreenItem.key);
      if (currentIndex < media.length - 1) {
        setFullscreenItem(media[currentIndex + 1]);
      }
    }
  };

  const goPrev = () => {
    if (fullscreenItem) {
      const currentIndex = media.findIndex((m) => m.key === fullscreenItem.key);
      if (currentIndex > 0) {
        setFullscreenItem(media[currentIndex - 1]);
      }
    }
  };

  if (loading) return <p style={{ textAlign: "center", padding: "6px" }}>Loading shared content...</p>;
  if (error) return <p style={{ textAlign: "center", padding: "6px", color: "red" }}>{error}</p>;
  if (media.length === 0) return <p style={{ textAlign: "center", padding: "6px" }}>No content for this share link.</p>;

  return (
    <>
      <div style={{ textAlign: "center", padding: "10px", marginBottom: "20px" }}>
        {!user ? (
          <div style={{ fontSize: "1.3em" }}>
            Hope you enjoy! Log in below to permanently unlock this content through your{" "}
            <a href="/Profile">profile!</a>
            <Login />
          </div>
        ) : (
          <div style={{ fontSize: "1em" }}>
            Welcome back, <a href="/Profile">{user.username}!</a> Hope you enjoy!
            {isDateShare && (
              <div style={{ marginTop: "8px" }}>
                This date has been saved to your permanently unlocked dates, which can be viewed in your{" "}
                <a href="/Profile#collapse-permanentlyunlockeddates">profile!</a>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full-screen modal */}
      {fullscreenItem && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.95)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={closeFullscreen}
        >
          <div
            style={{
              position: "absolute",
              right: "2%",
              top: "2%",
              fontSize: "3em",
              color: "#fff",
              cursor: "pointer",
            }}
            onClick={closeFullscreen}
          >
            x
          </div>

          {media.findIndex((m) => m.key === fullscreenItem.key) > 0 && (
            <div
              style={{
                position: "absolute",
                left: "2%",
                fontSize: "5em",
                color: "#fff",
                cursor: "pointer",
              }}
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
            >
              ‹-
            </div>
          )}

          <div
            style={{ maxWidth: "95%", maxHeight: "95%" }}
            onClick={(e) => e.stopPropagation()}
          >
            {fullscreenItem.isVideo ? (
              <video
                src={`${R2_PUBLIC_URL}/${fullscreenItem.key}`}
                controls
                autoPlay
                loop
                controlsList="nodownload"
                onContextMenu={(e) => e.preventDefault()}
                style={{
                  maxWidth: "100%",
                  maxHeight: "90vh",
                  width: "auto",
                  height: "auto",
                  objectFit: "contain",
                  background: "#000",
                }}
              />
            ) : (
              <img
                src={`${R2_PUBLIC_URL}/${fullscreenItem.key}`}
                alt={fullscreenItem.caption || ""}
                onContextMenu={(e) => e.preventDefault()}
                style={{
                  maxWidth: "100%",
                  maxHeight: "90vh",
                  width: "auto",
                  height: "auto",
                  objectFit: "contain",
                  background: "#000",
                }}
              />
            )}
          </div>

          {media.findIndex((m) => m.key === fullscreenItem.key) < media.length - 1 && (
            <div
              style={{
                position: "absolute",
                right: "2%",
                fontSize: "5em",
                color: "#fff",
                cursor: "pointer",
              }}
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
            >
              -›
            </div>
          )}
        </div>
      )}

      {/* Main content using the exact same MediaItem component as Gallery */}
      <div style={{ padding: "2px", maxWidth: "90%", margin: "0 auto", textAlign: "center" }}>
        <h2>
          {sharedCaption && `${sharedCaption} — `}
          {sharedDate}
        </h2>

        <div>
          {media.map((item) => (
            <MediaItem
              key={item.key}
              item={item}
              openFullscreen={openFullscreen}
              forceAccess={true}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default ShareView;