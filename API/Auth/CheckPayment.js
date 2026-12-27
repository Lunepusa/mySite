import { getUser } from "API/Auth/GetUser.js";
import { callGmailBridge } from "API/Auth/GmailBridge.js";
import { sendNotice } from "API/Notices/CreateNotice.js";

const CLAIMED_LABEL_ID = "Label_1909551957303359400";
const NON_PAYMENT_LABEL_ID = "Label_2723636466645469159";

export async function checkPayment(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);
  if (!user) {
    return Response.json({ code: "AUTH_FAILED" }, { status: 401 });
  }

  const { platform, username } = await request.json();
  if (!platform || !username) {
    return Response.json(
      { code: "BAD_INPUT", error: "Missing platform or username" },
      { status: 400 }
    );
  }

  // Lookup senders for this platform
  const platRow = await db
    .prepare("SELECT senders FROM platforms WHERE platform = ?")
    .bind(platform)
    .first();

  const senders = platRow ? JSON.parse(platRow.senders || "[]") : [];
  let fromClause = "";
  if (senders.length > 0) {
    fromClause = senders.map((s) => `from:${s}`).join(" OR ");
  } else {
    const domain = platform.toLowerCase().replace(/\s+/g, "") + ".com";
    fromClause = `from:@${domain}`;
  }

  // Last 7 days only
  const daysBack = 7;
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - daysBack);
  const sinceStr = sinceDate.toISOString().split("T")[0];

  const query = `${fromClause} "${username}" after:${sinceStr}`;

  const searchData = await callGmailBridge(env, "search_payments", {
    query,
    maxResults: 10,
    excludeLabelIds: [CLAIMED_LABEL_ID, NON_PAYMENT_LABEL_ID],
  });

  const messages = searchData.messages || [];
  if (messages.length === 0) {
    return Response.json({
      success: false,
      message: "No matching emails found in the last 7 days.",
    });
  }

  let foundPayments = 0;
  let totalAddedCents = 0;
  let processedIds = [];

  for (const msg of messages) {
    const bodyText = msg.bodyText || "";

    // Special handling for "Direct from LunePusa"
    if (platform === "Direct from LunePusa") {
      if (!msg.dateHeader) continue;

      const sendDate = new Date(msg.dateHeader);
      if (isNaN(sendDate.getTime())) continue;

      const mtDate = sendDate.toLocaleString("en-US", {
        timeZone: "America/Denver",
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
      });

      const [month, day, year] = mtDate.split("/");
      const creditCode = `CREDIT${month}${day}${year}`;

      if (!bodyText.includes(creditCode)) {
        continue;
      }
    }

    // Find non-zero dollar amount
    const dollarRegex = /\$[1-9]\d*(\.\d{1,2})?|USD\s*[1-9]\d*(\.\d{1,2})?/gi;
    const matches = bodyText.match(dollarRegex);
    if (!matches) continue;

    let paymentCents = 0;
    for (const match of matches) {
      const dollars = parseFloat(match.replace(/\$|USD\s*/gi, ""));
      if (dollars > 0) {
        paymentCents = Math.round(dollars * 100);
        break;
      }
    }
    if (paymentCents === 0) continue;

    // Process payment
    let walletData = { balance: 0 };
    if (user.wallet && user.wallet.trim() !== "[]") {
      try {
        walletData = JSON.parse(user.wallet);
      } catch (e) {
        console.error("Invalid wallet JSON:", e);
      }
    }
    walletData.balance = (walletData.balance || 0) + paymentCents;
    const updatedWalletJson = JSON.stringify(walletData);

    await db
      .prepare("UPDATE users SET wallet = ? WHERE id = ?")
      .bind(updatedWalletJson, user.id)
      .run();
    user.wallet = updatedWalletJson;

    await db
      .prepare(
        "INSERT INTO claimed_payments (user_id, username, platform, gmail_message_id, amount_cents, claimed_at) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .bind(
        user.id,
        username,
        platform,
        msg.id,
        paymentCents,
        Math.floor(Date.now() / 1000)
      )
      .run();

    // Apply "claimed" label using exact message ID
    await callGmailBridge(env, "label_message", {
      messageId: msg.id,
      addLabelIds: [CLAIMED_LABEL_ID],
    });

    foundPayments++;
    totalAddedCents += paymentCents;
    processedIds.push(msg.id);
  }
  if (foundPayments > 0) {
  const dollars = (totalAddedCents / 100).toFixed(2);
  await sendNotice(env, {
    userIds: [6],
    subject: `Payment added: $${dollars} (${user.username})`,
    message: `${user.username} added $${dollars} via ${platform} (${username}) /Profile`,
    noticeType: "admin",
  });
}

  return Response.json({
    success: foundPayments > 0,
    message:
      foundPayments > 0
        ? `Found ${foundPayments} payment(s) totaling $${(totalAddedCents / 100).toFixed(2)} – added to wallet!`
        : "No valid recent payments found (last 7 days). Contact LunePusa for older payments.",
    processedIds,
  });
}