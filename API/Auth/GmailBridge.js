export async function callGmailBridge(env, action, payload = {}) {
  const url = env.APPS_SCRIPT_URL?.trim();
  const secret = env.APPS_SCRIPT_SECRET?.trim();

  const missing = [];
  if (!url) missing.push("APPS_SCRIPT_URL");
  if (!secret) missing.push("APPS_SCRIPT_SECRET");
  if (missing.length > 0) {
    throw new Error(`Missing Worker secret(s): ${missing.join(", ")}`);
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      ...payload,
      action,
      secret,
    }),
    redirect: "follow",
  });

  const rawText = await response.text();
  let data = {};
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(
      `Apps Script returned non-JSON (${response.status}): ${rawText.slice(0, 200)}`
    );
  }

  if (!response.ok || !data.ok) {
    throw new Error(
      `Apps Script error (${action}): ${data.error || `HTTP ${response.status}`}`
    );
  }

  return data;
}