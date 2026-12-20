import { refreshGmailToken } from "../Auth/RefreshGmailToken.js";
import { sendEmail } from "../Auth/SendEmail.js";

const DEFAULT_SITE_URL = "https://lunepusa.com";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_NOTICE_TYPES = new Set([
  "summary_daily",
  "summary_weekly",
  "summary_monthly",
  "suggestion_created",
  "tag_approved",
  "live_available",
  "tag_rejected",
]);

const escapeHtml = (str) =>
  String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");


function extractEmailFromPairs(rawPairs) {
  if (!rawPairs || typeof rawPairs !== "string") return "";
  const trimmed = rawPairs.trim();
  if (!trimmed || trimmed === "null" || trimmed === "[]") return "";

  try {
    const pairs = JSON.parse(trimmed);
    if (!Array.isArray(pairs)) return "";
    const entry = pairs.find(
      (p) =>
        p &&
        typeof p.platform === "string" &&
        p.platform.trim().toLowerCase() === "email"
    );
    const addr = String(entry?.username || "").trim().toLowerCase();
    return EMAIL_REGEX.test(addr) ? addr : "";
  } catch (err) {
    console.error("Invalid saved_payment_pairs JSON:", err);
    return "";
  }
}

function parseNoticeMessage(raw, siteUrl) {
  if (!raw) return { href: null, text: "" };
  const trimmed = raw.trim();
  const base = siteUrl.replace(/\/$/, "");

  const toAbsoluteHref = (url) => {
    if (/^https?:\/\//i.test(url)) return url;
    if (url.startsWith("/")) return `${base}${url}`;
    return null;
  };

  if (
    !/\s/.test(trimmed) &&
    (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/"))
  ) {
    return { href: toAbsoluteHref(trimmed), text: "" };
  }

  const match = trimmed.match(
  /(?:^|\s)(https?:\/\/[^\s]+|\/[a-zA-Z0-9_-]+[^\s]*)/
);
if (match) {
  const href = toAbsoluteHref(match[1]);
  const text = trimmed.replace(match[0], " ").replace(/\s{2,}/g, " ").trim();
  return { href, text };
}


  return { href: null, text: trimmed };
}

export async function sendNoticeEmails(
  env,
  userIds,
  rawMessage,
  noticeType,
  options = {}
) {
  const token = String(noticeType || "").trim().toLowerCase();
  if (!ALLOWED_NOTICE_TYPES.has(token)) {
    console.warn("sendNoticeEmails skipped: missing/invalid noticeType:", noticeType);
    return { emailedCount: 0, failedCount: 0 };
  }

  const db = env.Db;
  const cleanIds = [
    ...new Set((userIds || []).map(String).filter((id) => /^\d+$/.test(id))),
  ];
  if (cleanIds.length === 0) {
    return { emailedCount: 0, failedCount: 0 };
  }

  const recipients = [];
  const chunkSize = 50; // stays well under D1 bound-parameter limits

  for (let i = 0; i < cleanIds.length; i += chunkSize) {
    const chunk = cleanIds.slice(i, i + chunkSize);
    const placeholders = chunk.map(() => "?").join(",");
    const { results } = await db
      .prepare(
        `SELECT saved_payment_pairs FROM users
         WHERE id IN (${placeholders})
           AND (',' || REPLACE(COALESCE(email_notices, ''), ' ', '') || ',') LIKE ('%,' || ? || ',%')`
      )
      .bind(...chunk, token)
      .all();

    for (const row of results || []) {
      const addr = extractEmailFromPairs(row.saved_payment_pairs);
      if (addr) recipients.push(addr);
    }
  }

  const uniqueEmails = [...new Set(recipients)];
  if (uniqueEmails.length === 0) {
    return { emailedCount: 0, failedCount: 0 };
  }

  const siteUrl = (env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, "");
  const { href, text } = parseNoticeMessage(rawMessage, siteUrl);
  const subject = options.subject || "New notice on LunePusa";

  const htmlMessage = `
    <div style="font-family: Arial, sans-serif; color: #222; max-width: 600px; line-height: 1.5;">
      <h2 style="margin: 0 0 12px 0; font-size: 18px;">You have a new notice on LunePusa</h2>
      ${text ? `<p style="margin: 0 0 16px 0; padding: 10px 12px; border-left: 3px solid #7abdff; background: #f4f8fc;">${escapeHtml(text)}</p>` : ""}
      ${href ? `<p style="margin: 0 0 16px 0;"><a href="${escapeHtml(href)}" style="display: inline-block; padding: 8px 14px; background: #111; color: #fff; text-decoration: none; border-radius: 4px;">View Details →</a></p>` : ""}
      <p style="font-size: 12px; color: #666; margin-top: 24px;">
        Manage or turn off email notices anytime on your <a href="${escapeHtml(siteUrl)}/Profile">Profile page</a>.
      </p>
    </div>
  `;

  const accessToken = await refreshGmailToken(env);
  let emailedCount = 0;
  let failedCount = 0;

  for (const addr of uniqueEmails) {
    try {
      await sendEmail(
        accessToken,
        addr,
        subject,
        htmlMessage,
        env.SENDER_EMAIL || null
      );
      emailedCount++;
    } catch (err) {
      console.error(`Failed emailing ${addr}:`, err);
      failedCount++;
    }
  }

  return { emailedCount, failedCount };
}