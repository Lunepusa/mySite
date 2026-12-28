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

function formatNoticeText(text) {
  return escapeHtml(text).replace(/&lt;br\s*\/?&gt;|\n/gi, "<br>");
}

function buildNoticeHtml(rawMessage, siteUrl, subject) {
  const { href, text } = parseNoticeMessage(rawMessage, siteUrl);

  return `
    <div style="font-family: Arial, sans-serif; color: #222; line-height: 1.5; max-width: 600px;">
      ${text ? `<p style="margin: 0 0 14px 0;">${formatNoticeText(text)}</p>` : ""}
      ${href ? `<p style="margin: 0 0 14px 0;"><a href="${escapeHtml(href)}">${escapeHtml(href)}</a></p>` : ""}
      <p style="margin: 24px 0 0 0;">
        LunePusa<br>
        lunepusa@gmail.com<br>
        <a href="https://lunepusa.com/?email-dm">lunepusa.com/?email-dm</a>
      </p>
      <p style="font-size: 12px; color: #666; margin-top: 24px;">
        Manage or turn off email notices anytime on your <a href="${escapeHtml(siteUrl)}/Profile">Profile page</a>.
      </p>
    </div>
  `;
}

async function alertAdminsOfFailures(env, originalToken, failures, canEmail) {
  try {
    const db = env.Db;
    const { results } = await db
      .prepare(
        `SELECT id FROM users
         WHERE LOWER(',' || REPLACE(COALESCE(email_notices, ''), ' ', '') || ',') LIKE '%,admin,%'`
      )
      .all();

    const adminIds = (results || []).map((r) => String(r.id));
    if (adminIds.length === 0) return;

    const details = failures
      .map((f) => `user ${f.user_id ?? "?"} (${f.email || "no email"}): ${f.reason}`)
      .join(" | ");
    const failMessage = `Email failure for "${originalToken}" (${failures.length}): ${details}`.slice(
      0,
      1000
    );

    // Always write an in-site notice so failures still appear if Gmail is down
    await db
      .prepare(
        "INSERT INTO notices (user_ids, notice_date, message) VALUES (?, ?, ?)"
      )
      .bind(adminIds.join(","), Math.floor(Date.now() / 1000), failMessage)
      .run();

    if (canEmail) {
      await sendNoticeEmails(env, adminIds, failMessage, "admin", {
        subject: `Notice email failed (${failures.length})`,
      });
    }
  } catch (err) {
    console.error("Failed to alert admin of email failures:", err);
  }
}

export async function sendNoticeEmails(
  env,
  userIds,
  rawMessage,
  noticeType,
  options = {}
) {
  const token = String(noticeType || "").trim().toLowerCase();
  if (!token || token.includes(",")) {
    return { emailedCount: 0, failedCount: 0, failures: [] };
  }

  const cleanIds = [
    ...new Set((userIds || []).map(String).filter((id) => /^\d+$/.test(id))),
  ];
  if (cleanIds.length === 0) {
    return { emailedCount: 0, failedCount: 0, failures: [] };
  }

  const db = env.Db;
  const emailToUserIds = new Map();
  const failures = [];
  const chunkSize = 50;

  for (let i = 0; i < cleanIds.length; i += chunkSize) {
    const chunk = cleanIds.slice(i, i + chunkSize);
    const placeholders = chunk.map(() => "?").join(",");

    const { results } = await db
      .prepare(
        `SELECT id, saved_payment_pairs FROM users
         WHERE id IN (${placeholders})
           AND LOWER(',' || REPLACE(COALESCE(email_notices, ''), ' ', '') || ',') LIKE ('%,' || ? || ',%')`
      )
      .bind(...chunk, token)
      .all();

    for (const row of results || []) {
      const { email, error } = inspectEmailFromPairs(row.saved_payment_pairs);
      if (error) {
        failures.push({
          user_id: row.id,
          email: email || null,
          reason: error,
        });
        continue;
      }
      if (!email) continue;

      if (!emailToUserIds.has(email)) {
        emailToUserIds.set(email, []);
      }
      emailToUserIds.get(email).push(row.id);
    }
  }

  let emailedCount = 0;
  let tokenRefreshFailed = false;

  if (emailToUserIds.size > 0) {
    const siteUrl = (env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, "");
    const subject = options.subject || "New notice on LunePusa";
    const htmlMessage = buildNoticeHtml(rawMessage, siteUrl, subject);

    try {
      for (const [addr, ids] of emailToUserIds.entries()) {
        try {
          await sendEmail(env, addr, subject, htmlMessage, env.SENDER_EMAIL || null);
          emailedCount++;
        } catch (err) {
          failures.push({
            user_id: ids.join(","),
            email: addr,
            reason: err?.message || "Gmail send failed",
          });
        }
      }
    } catch (err) {
      tokenRefreshFailed = true;
      const reason = `Gmail token refresh failed: ${err?.message || "Unknown error"}`;
      for (const [addr, ids] of emailToUserIds.entries()) {
        failures.push({
          user_id: ids.join(","),
          email: addr,
          reason,
        });
      }
    }
  }

  if (failures.length > 0) {
    console.error(`Notice email failures (${token}):`, failures);
    if (token !== "admin") {
      await alertAdminsOfFailures(env, token, failures, !tokenRefreshFailed);
    }
  }

  return {
    emailedCount,
    failedCount: failures.length,
    failures,
  };
}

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
function formatNoticeText(text) {
  return escapeHtml(text).replace(/<br\s*\/?>|\n/gi, "<br>");
}

function buildNoticeHtml(rawMessage, siteUrl, subject) {
  const { href, text } = parseNoticeMessage(rawMessage, siteUrl);

  return `
    <div style="font-family: Arial, sans-serif; color: #222; line-height: 1.5; max-width: 600px;">
      ${text ? `<p style="margin: 0 0 14px 0;">${formatNoticeText(text)}</p>` : ""}
      ${href ? `<p style="margin: 0 0 14px 0;"><a href="${escapeHtml(href)}">${escapeHtml(href)}</a></p>` : ""}
      <p style="margin: 24px 0 0 0;">
        LunePusa<br>
        lunepusa@gmail.com<br>
        <a href="https://lunepusa.com/?email-dm">lunepusa.com/?email-dm</a>
      </p>
      <p style="font-size: 12px; color: #666; margin-top: 24px;">
        Manage or turn off email notices anytime on your <a href="${escapeHtml(siteUrl)}/Profile">Profile page</a>.
      </p>
    </div>
  `;
}

async function alertAdminsOfFailures(env, originalToken, failures, canEmail) {
  try {
    const db = env.Db;
    const { results } = await db
      .prepare(
        `SELECT id FROM users
         WHERE LOWER(',' || REPLACE(COALESCE(email_notices, ''), ' ', '') || ',') LIKE '%,admin,%'`
      )
      .all();

    const adminIds = (results || []).map((r) => String(r.id));
    if (adminIds.length === 0) return;

    const details = failures
      .map((f) => `user ${f.user_id ?? "?"} (${f.email || "no email"}): ${f.reason}`)
      .join(" | ");
    const failMessage = `Email failure for "${originalToken}" (${failures.length}): ${details}`.slice(
      0,
      1000
    );

    // Always write an in-site notice so failures still appear if Gmail is down
    await db
      .prepare(
        "INSERT INTO notices (user_ids, notice_date, message) VALUES (?, ?, ?)"
      )
      .bind(adminIds.join(","), Math.floor(Date.now() / 1000), failMessage)
      .run();

    if (canEmail) {
      await sendNoticeEmails(env, adminIds, failMessage, "admin", {
        subject: `Notice email failed (${failures.length})`,
      });
    }
  } catch (err) {
    console.error("Failed to alert admin of email failures:", err);
  }
}

export async function sendNoticeEmails(
  env,
  userIds,
  rawMessage,
  noticeType,
  options = {}
) {
  const token = String(noticeType || "").trim().toLowerCase();
  if (!token || token.includes(",")) {
    return { emailedCount: 0, failedCount: 0, failures: [] };
  }

  const cleanIds = [
    ...new Set((userIds || []).map(String).filter((id) => /^\d+$/.test(id))),
  ];
  if (cleanIds.length === 0) {
    return { emailedCount: 0, failedCount: 0, failures: [] };
  }

  const db = env.Db;
  const emailToUserIds = new Map();
  const failures = [];
  const chunkSize = 50;

  for (let i = 0; i < cleanIds.length; i += chunkSize) {
    const chunk = cleanIds.slice(i, i + chunkSize);
    const placeholders = chunk.map(() => "?").join(",");

    const { results } = await db
      .prepare(
        `SELECT id, saved_payment_pairs FROM users
         WHERE id IN (${placeholders})
           AND LOWER(',' || REPLACE(COALESCE(email_notices, ''), ' ', '') || ',') LIKE ('%,' || ? || ',%')`
      )
      .bind(...chunk, token)
      .all();

    for (const row of results || []) {
      const { email, error } = inspectEmailFromPairs(row.saved_payment_pairs);
      if (error) {
        failures.push({
          user_id: row.id,
          email: email || null,
          reason: error,
        });
        continue;
      }
      if (!email) continue;

      if (!emailToUserIds.has(email)) {
        emailToUserIds.set(email, []);
      }
      emailToUserIds.get(email).push(row.id);
    }
  }

  let emailedCount = 0;
  let tokenRefreshFailed = false;

  if (emailToUserIds.size > 0) {
    const siteUrl = (env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, "");
    const subject = options.subject || "New notice on LunePusa";
    const htmlMessage = buildNoticeHtml(rawMessage, siteUrl, subject);

    try {
      for (const [addr, ids] of emailToUserIds.entries()) {
        try {
          await sendEmail(env, addr, subject, htmlMessage, env.SENDER_EMAIL || null);
          emailedCount++;
        } catch (err) {
          failures.push({
            user_id: ids.join(","),
            email: addr,
            reason: err?.message || "Gmail send failed",
          });
        }
      }
    } catch (err) {
      tokenRefreshFailed = true;
      const reason = `Gmail token refresh failed: ${err?.message || "Unknown error"}`;
      for (const [addr, ids] of emailToUserIds.entries()) {
        failures.push({
          user_id: ids.join(","),
          email: addr,
          reason,
        });
      }
    }
  }

  if (failures.length > 0) {
    console.error(`Notice email failures (${token}):`, failures);
    if (token !== "admin") {
      await alertAdminsOfFailures(env, token, failures, !tokenRefreshFailed);
    }
  }

  return {
    emailedCount,
    failedCount: failures.length,
    failures,
  };
}