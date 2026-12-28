import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export const R2_PUBLIC_URL = "https://files.lunepusa.com";

export const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `https://api.lunepusa.workers.dev${endpoint}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });

    // Broadcast worker errors without draining the original response body
    if (!res.ok) {
      let workerPayload = { code: "UNKNOWN", debug: null };
      try {
        workerPayload = await res.clone().json();
      } catch (e) {
        // Fallback if the worker returned plain text instead of JSON
      }

      window.dispatchEvent(
        new CustomEvent("api-error", { detail: workerPayload })
      );
    }

    return res;
  } catch (networkError) {
    // Catch physical network disconnections (e.g., lost WiFi)
    window.dispatchEvent(
      new CustomEvent("api-error", {
        detail: { code: "NETWORK_DOWN", debug: { message: networkError.message } },
      })
    );
    throw networkError;
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// Context + hook to access auth state anywhere in the app
// ──────────────────────────────────────────────────────────────────────────────
const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// ──────────────────────────────────────────────────────────────────────────────
// Combined Login + Signup form component
// Handles both modes + shows current user + logout when authenticated
// ──────────────────────────────────────────────────────────────────────────────
export const Login = () => {
  const { user, loadUser } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const lowerUsername = username.toLowerCase().trim();

    const res = await apiFetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: lowerUsername,
        password,
        mode: isSignup ? "signup" : "login",
      }),
    });

    const data = await res.json();

    if (data.success) {
      localStorage.setItem("token", data.token);
      await loadUser();
    } else {
      setError(data.error || "Failed");
    }
  };

  if (user) {
    return (
      <div>
        Logged in as {user.username}{" "}
        <button
          onClick={async () => {
            await apiFetch("/logout", { method: "POST" });
            localStorage.removeItem("token");
            await loadUser();
          }}
        >
          Log Out
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{isSignup ? "Sign Up" : "Log In"}</h2>
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit">{isSignup ? "Sign Up" : "Log In"}</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <p>
        <button type="button" onClick={() => setIsSignup(!isSignup)}>
          {isSignup ? "Already have an account? Log In" : "No account? Sign Up"}
        </button>
      </p>
    </form>
  );
};

const parseSavedPairs = (raw) => {
  if (!raw || raw.trim() === "" || raw.trim() === "null" || raw.trim() === "[]") {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Invalid saved_payment_pairs JSON:", e);
    return [];
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// Root auth provider — manages user state, token, wallet, notices, derived flags
// Wrap your entire app with <AuthProvider> ... </AuthProvider>
// ──────────────────────────────────────────────────────────────────────────────
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [walletBalance, setWalletBalance] = useState("0.00");
  const [savedPairs, setSavedPairs] = useState([]);
  const [notices, setNotices] = useState([]);

  const refreshNotices = useCallback(async () => {
    try {
      const res = await apiFetch("/get-notices");
      if (res.ok) {
        const data = await res.json();
        setNotices(data.notices || []);
      }
    } catch (e) {
      console.error("Failed to load notices:", e);
    }
  }, []);

  const clearNotice = useCallback(
    async (id) => {
      setNotices((prev) => prev.filter((n) => n.id !== id));
      try {
        const res = await apiFetch("/clear-notice", {
          method: "POST",
          body: JSON.stringify({ id }),
        });
        if (!res.ok) {
          await refreshNotices();
        }
      } catch (e) {
        console.error("Failed to clear notice:", e);
        await refreshNotices();
      }
    },
    [refreshNotices]
  );

  const updateUserFields = useCallback((partial) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
    if (partial.saved_payment_pairs !== undefined) {
      setSavedPairs(parseSavedPairs(partial.saved_payment_pairs));
    }
  }, []);

  // Core function: fetch current user data from /me endpoint
  const loadUser = async (showLoading = false) => {
  if (showLoading) setLoading(true);
    try {
      const res = await apiFetch("/me");
      if (res.ok) {
        const data = await res.json();
        const fetchedUser = data.user || null;
        setUser(fetchedUser);

        // Parse wallet balance stored as JSON string in user.wallet
        let balanceCents = 0;
        if (fetchedUser?.wallet && fetchedUser.wallet.trim() !== "[]") {
          try {
            const walletData = JSON.parse(fetchedUser.wallet);
            balanceCents = walletData.balance || 0;
          } catch (e) {
            console.error("Invalid wallet JSON:", e);
          }
        }
        setWalletBalance((balanceCents / 100).toFixed(2));

        setSavedPairs(parseSavedPairs(fetchedUser?.saved_payment_pairs));

        try {
          const noticesRes = await apiFetch("/get-notices");
          if (noticesRes.ok) {
            const noticesData = await noticesRes.json();
            setNotices(noticesData.notices || []);
          } else {
            setNotices([]);
          }
        } catch (e) {
          console.error("Failed to load notices:", e);
          setNotices([]);
        }
      } else {
        setUser(null);
        setNotices([]);
        setWalletBalance("0.00");
        setSavedPairs([]);
      }
    } catch (err) {
      console.error("Failed to load user:", err);
      setUser(null);
      setNotices([]);
      setWalletBalance("0.00");
      setSavedPairs([]);
    }  finally {
    if (showLoading) setLoading(false);
  }
  };

  useEffect(() => {
    loadUser(true);
  }, []);

  // Alias so components can call refreshUser() after purchases/spends
  const refreshUser = () => loadUser(false);

  // Derived boolean states
  const isLoggedIn = !!user;
  const isAdmin = user?.is_admin || false;

  // Active subscription check (or admin override)
  const isSubscriber =
    user?.subscription_expires > Math.floor(Date.now() / 1000) || isAdmin;

  // Sorted list of purchased/unlocked dates (newest first)
  const unlockedDates = user?.purchased_dates
    ? user.purchased_dates
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean)
        .sort((a, b) => b.localeCompare(a))
    : [];

  const hasAccessForDate = (dateString) => {
    return Boolean(
      isAdmin ||
        isSubscriber ||
        (unlockedDates && unlockedDates.includes(dateString))
    );
  };

  const value = {
    user,
    loading,
    loadUser: refreshUser,
    isLoggedIn,
    isAdmin,
    unlockedDates,
    isSubscriber,
    hasAccessForDate,
    walletBalance, // formatted string "XX.XX"
    refreshUser, // convenience alias for loadUser
    savedPairs,
    notices,
    noticeCount: notices.length,
    clearNotice,
    refreshNotices,
    updateUserFields,
  };

  if (loading) return <p>Loading auth...</p>;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;