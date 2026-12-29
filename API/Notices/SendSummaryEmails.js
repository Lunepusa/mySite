import { sendEmail } from "API/Auth/SendEmail.js";

const DEFAULT_SITE_URL = "https://lunepusa.com";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (str) =>
  String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function inspectEmailFromPairs(rawPairs) {
  if (!rawPairs || typeof rawPairs !== "string") {
    return { email: "", error: null };
  }
  const trimmed = rawPairs.trim();
  if (!trimmed || trimmed === "null" || trimmed === "[]") {
    return { email: "", error: null };
  }

  try {
    const pairs = JSON.parse(trimmed);
    if (!Array.isArray(pairs)) {
      return { email: "", error: "Invalid saved_payment_pairs format" };
    }
    const entry = pairs.find(
      (p) =>
        p &&
        typeof p.platform === "string" &&
        p.platform.trim().toLowerCase() === "email"
    );
    const addr = String(entry?.username || "").trim().toLowerCase();
    if (!addr) return { email: "", error: null };
    if (!EMAIL_REGEX.test(addr)) {
      return { email: addr, error: "Invalid email format" };
    }
    return { email: addr, error: null };
  } catch (err) {
    return {
      email: "",
      error: `Corrupt saved_payment_pairs JSON: ${err.message}`,
    };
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

  const match = trimmed.match(/(?:^|\s)(https?:\/\/[^\s]+|\/[^\s]+)/);
  if (match) {
    const rawHref = match[1];
    const href = toAbsoluteHref(rawHref.replace(/[.,!?;:)]+$/, ""));
    const text = trimmed
      .replace(rawHref, "")
      .replace(/[ \t]{2,}/g, " ")
      .trim();
    return { href, text };
  }

  return { href: null, text: trimmed };
}

function formatNoticeText(text) {
  return escapeHtml(text).replace(/&lt;br\s*\/?&gt;|\n/gi, "<br>");
}

function formatNoticeDate(unixSeconds) {
  if (!unixSeconds) return "";
  return new Date(unixSeconds * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildSummaryHtml(userNotices, siteUrl, label) {
  const itemsHtml = userNotices
    .map((notice) => {
      const { href, text } = parseNoticeMessage(notice.message, siteUrl);
      const dateStr = formatNoticeDate(notice.notice_date);
      const content = text ? formatNoticeText(text) : escapeHtml(href || "");

      return `
        <p style="margin: 0 0 12px 0;">
          ${dateStr ? `<span style="color: #666;">${escapeHtml(dateStr)}:</span> ` : ""}
          ${
            href
              ? `<a href="${escapeHtml(href)}">${content}</a>`
              : content
          }
        </p>
      `;
    })
    .join("");

  return `
    <div style="font-family: Arial, sans-serif; color: #222; line-height: 1.5; max-width: 600px;">
      <p style="margin: 0 0 14px 0;">Here is your ${escapeHtml(label)} summary of unread notices on LunePusa.com:</p>
      ${itemsHtml}
      <p style="margin: 24px 0 0 0;">
        LunePusa<br>
        lunepusa@gmail.com<br>
        <a href="https://lunepusa.com/?email-dm">lunepusa.com/?email-dm</a>
      </p>
      <p style="font-size: 12px; color: #666; margin-top: 24px;">
        Manage or turn off email notices anytime on your <a href="${escapeHtml(siteUrl)}/Profile#collapse-noticesettings">Profile page</a>.
      </p>
    </div>
  `;
}

export async function sendSummaryEmails(env, frequency) {
  const token = String(frequency || "").trim().toLowerCase();
  const labelMap = {
    summary_daily: "daily",
    summary_weekly: "weekly",
    summary_monthly: "monthly",
  };
  const label = labelMap[token];
  if (!label) {
    return { emailedCount: 0, skippedCount: 0, failedCount: 0, failures: [] };
  }

  const db = env.Db;
  const siteUrl = (env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, "");

  const { results: users } = await db
    .prepare(
      `SELECT id, saved_payment_pairs FROM users
       WHERE LOWER(',' || REPLACE(COALESCE(email_notices, ''), ' ', '') || ',') LIKE ('%,' || ? || ',%')`
    )
    .bind(token)
    .all();

  if (!users || users.length === 0) {
    return { emailedCount: 0, skippedCount: 0, failedCount: 0, failures: [] };
  }

  let emailedCount = 0;
  let skippedCount = 0;
  const failures = [];

  for (const user of users) {
    const { email, error } = inspectEmailFromPairs(user.saved_payment_pairs);
    if (error) {
      failures.push({ user_id: user.id, email: email || null, reason: error });
      continue;
    }
    if (!email) {
      skippedCount++;
      continue;
    }

    const { results: userNotices } = await db
      .prepare(
        `SELECT id, notice_date, message FROM notices
         WHERE (',' || REPLACE(COALESCE(user_ids, ''), ' ', '') || ',') LIKE ('%,' || ? || ',%')
         ORDER BY notice_date DESC`
      )
      .bind(String(user.id))
      .all();

    if (!userNotices || userNotices.length === 0) {
      skippedCount++;
      continue;
    }

    const subject = `Your ${label} LunePusa notice summary (${userNotices.length})`;
    const htmlMessage = buildSummaryHtml(userNotices, siteUrl, label);

    try {
      await sendEmail(env, email, subject, htmlMessage, env.SENDER_EMAIL || null);
      emailedCount++;
    } catch (err) {
      failures.push({
        user_id: user.id,
        email,
        reason: err?.message || "Gmail send failed",
      });
    }
  }

  if (failures.length > 0) {
    console.error(`Summary email failures (${token}):`, failures);
  }

  return {
    emailedCount,
    skippedCount,
    failedCount: failures.length,
    failures,
  };
}
