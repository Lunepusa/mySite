function utf8ToBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function encodeMimeHeader(text) {
  const clean = String(text || "").replace(/[\r\n]+/g, " ").trim();
  const bytes = new TextEncoder().encode(clean);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `=?UTF-8?B?${btoa(binary)}?=`;
}

export async function sendEmail(
  accessToken,
  toAddress,
  subject,
  htmlMessage,
  fromAddress = null
) {
  const cleanTo = String(toAddress || "").replace(/[\r\n]+/g, "").trim();
  const headers = [];

  if (fromAddress) {
    headers.push(`From: ${String(fromAddress).replace(/[\r\n]+/g, "").trim()}`);
  }

  headers.push(
    `To: ${cleanTo}`,
    `Subject: ${encodeMimeHeader(subject)}`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "",
    htmlMessage
  );

  const raw = utf8ToBase64Url(headers.join("\r\n"));

  const res = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gmail send failed (${res.status}): ${errText}`);
  }

  return await res.json();
}