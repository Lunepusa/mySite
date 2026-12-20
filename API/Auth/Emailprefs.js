import { getUser } from "./GetUser.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUMMARY_TOKENS = new Set([
  "summary_daily",
  "summary_weekly",
  "summary_monthly",
]);
const ALLOWED_TOKENS = new Set([
  ...SUMMARY_TOKENS,
  "suggestion_created",
  "tag_approved",
  "live_available",
]);

function parseSavedPairs(rawPairs) {
  if (
    !rawPairs ||
    rawPairs.trim() === "" ||
    rawPairs.trim() === "null" ||
    rawPairs.trim() === "[]"
  ) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawPairs);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Invalid JSON in saved_payment_pairs:", err, rawPairs);
    return [];
  }
}

export async function emailPrefs(request, env) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method Not Allowed" }, { status: 405 });
  }

  const user = await getUser(request, env);
  if (!user) {
    return Response.json({ code: "AUTH_FAILED" }, { status: 401 });
  }

  const db = env.Db;

  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (email && (email.length > 254 || !EMAIL_REGEX.test(email))) {
      return Response.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const rawTokens = Array.isArray(body.email_notices)
      ? body.email_notices
      : String(body.email_notices || "").split(",");

    const cleanTokens = [
      ...new Set(
        rawTokens
          .map((t) => String(t).trim().toLowerCase())
          .filter((t) => ALLOWED_TOKENS.has(t))
      ),
    ];

    // Enforce mutually exclusive summary frequency
    const selectedSummary = cleanTokens.find((t) => SUMMARY_TOKENS.has(t));
    const finalTokens = cleanTokens.filter((t) => !SUMMARY_TOKENS.has(t));
    if (selectedSummary) {
      finalTokens.unshift(selectedSummary);
    }

    if (finalTokens.length > 0 && !email) {
      return Response.json(
        { error: "Enter an email address to enable email notices." },
        { status: 400 }
      );
    }

    const existingPairs = parseSavedPairs(user.saved_payment_pairs);
    const otherPairs = existingPairs.filter(
      (p) =>
        p &&
        typeof p.platform === "string" &&
        p.platform.trim().toLowerCase() !== "email"
    );

    const updatedPairs = email
      ? [...otherPairs, { platform: "email", username: email }]
      : otherPairs;

    const updatedPairsJson = JSON.stringify(updatedPairs);
    const emailNoticesCsv = finalTokens.join(",");

    await db
      .prepare(
        "UPDATE users SET saved_payment_pairs = ?, email_notices = ? WHERE id = ?"
      )
      .bind(updatedPairsJson, emailNoticesCsv, user.id)
      .run();

    return Response.json({
      success: true,
      email,
      saved_payment_pairs: updatedPairsJson,
      savedPairs: updatedPairs,
      email_notices: emailNoticesCsv,
    });
  } catch (err) {
    console.error("Email prefs error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}