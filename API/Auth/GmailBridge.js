function describeUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const maskedPath = parsed.pathname.replace(
      /(\/macros\/(?:u\/\d+\/)?s\/)[^/]+/,
      "$1***"
    );
    return `${parsed.origin}${maskedPath}${parsed.search ? "?..." : ""}`;
  } catch {
    return "INVALID_URL_FORMAT";
  }
}

function extractHtmlTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? match[1].replace(/\s+/g, " ").trim() : null;
}

export async function callGmailBridge(env, action, payload = {}) {
  const url = env.APPS_SCRIPT_URL?.trim();
  const secret = env.APPS_SCRIPT_SECRET?.trim();

  const missing = [];
  if (!url) missing.push("APPS_SCRIPT_URL");
  if (!secret) missing.push("APPS_SCRIPT_SECRET");
  if (missing.length > 0) {
    throw new Error(`Missing Worker secret(s): ${missing.join(", ")}`);
  }

  let response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      ...payload,
      action,
      secret,
    }),
    redirect: "manual",
  });

  const firstStatus = response.status;
  let hopInfo = `${firstStatus} at ${describeUrl(url)}`;

  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get("location");
    if (!location) {
      throw new Error(
        `Apps Script redirect (${firstStatus}) missing Location header at ${describeUrl(url)}`
      );
    }

    const redirectUrl = new URL(location, url).toString();
    hopInfo += ` -> ${describeUrl(redirectUrl)}`;

    if (new URL(redirectUrl).hostname === "accounts.google.com") {
      throw new Error(
        `Apps Script redirected to Google Sign-In [${hopInfo}]. Set "Who has access" to "Anyone" and deploy a new version.`
      );
    }

    response = await fetch(redirectUrl, {
      method: "GET",
      redirect: "follow",
    });
  }

  const rawText = await response.text();
  let data = {};
  try {
    data = JSON.parse(rawText);
  } catch {
    const title = extractHtmlTitle(rawText);
    const snippet = rawText
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 200);

    throw new Error(
      `Apps Script returned non-JSON (${response.status}) [${hopInfo}]` +
        (title ? ` title="${title}"` : "") +
        (snippet ? `: ${snippet}` : "")
    );
  }

  if (!response.ok || !data.ok) {
    throw new Error(
      `Apps Script error (${action}): ${data.error || `HTTP ${response.status}`}`
    );
  }

  return data;
}