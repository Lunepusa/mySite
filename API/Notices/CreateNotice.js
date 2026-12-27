import { getUser } from "API/Auth/GetUser.js";
import { sendNoticeEmails } from "API/Notices/SendNoticeEmail.js";


/** 
 * import { sendNotice } from "API/Notices/CreateNotice.js";
try {
  await sendNotice(env, {
    userIds: [targetUserId], // or targetAll: true
    message: "Your notice text here /lounge#20261226",
    noticeType: "live_available",
    subject: "Short email subject",
  });
} catch (err) {
  console.error("Failed to send notice:", err);
}
}); */
const isAdminUser = (user) =>
  Boolean(user && (user.is_admin || user.username?.toLowerCase() === "lunepusa"));

/**
 * Single entry point for creating any notice (in-site D1 row + optional email).
 */
export async function sendNotice(
  env,
  {
    userIds = [],
    targetAll = false,
    message = "",
    noticeDate = null,
    noticeType = null,
    sendEmail = true,
    subject,
  } = {}
) {
  const db = env.Db;
  const cleanMessage = String(message || "").trim().slice(0, 1000);
  if (!cleanMessage) {
    return {
      id: null,
      notified_count: 0,
      emailed_count: 0,
      email_failed_count: 0,
      email_failures: [],
    };
  }

  let rawIds = [];
  if (targetAll) {
    const { results } = await db.prepare("SELECT id FROM users").all();
    rawIds = (results || []).map((row) => String(row.id));
  } else if (Array.isArray(userIds)) {
    rawIds = userIds.map((id) => String(id).trim());
  } else {
    rawIds = String(userIds || "")
      .split(",")
      .map((id) => id.trim());
  }

  const cleanIds = [...new Set(rawIds.filter((id) => /^\d+$/.test(id)))];
  if (cleanIds.length === 0) {
    return {
      id: null,
      notified_count: 0,
      emailed_count: 0,
      email_failed_count: 0,
      email_failures: [],
    };
  }

  const parsedDate = Number(noticeDate);
  const finalDate =
    Number.isFinite(parsedDate) && parsedDate > 0
      ? Math.floor(parsedDate)
      : Math.floor(Date.now() / 1000);

  const insertRes = await db
    .prepare(
      "INSERT INTO notices (user_ids, notice_date, message) VALUES (?, ?, ?)"
    )
    .bind(cleanIds.join(","), finalDate, cleanMessage)
    .run();
  const insertedId = insertRes.meta?.last_row_id ?? null;

  let emailedCount = 0;
  let failedCount = 0;
  let emailFailures = [];

  if (sendEmail) {
    try {
      const emailResult = await sendNoticeEmails(
        env,
        cleanIds,
        cleanMessage,
        noticeType,
        { subject }
      );
      emailedCount = emailResult.emailedCount;
      failedCount = emailResult.failedCount;
      emailFailures = emailResult.failures || [];
    } catch (err) {
      console.error("Notice email dispatch failed:", err);
      failedCount = 1;
      emailFailures = [
        { user_id: null, email: null, reason: err?.message || "Dispatch error" },
      ];
    }
  }

  return {
    id: insertedId,
    notified_count: cleanIds.length,
    emailed_count: emailedCount,
    email_failed_count: failedCount,
    email_failures: emailFailures,
  };
}

export async function createNotice(request, env) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method Not Allowed" }, { status: 405 });
  }

  const user = await getUser(request, env);
  if (!isAdminUser(user)) {
    return Response.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const message = String(body.message || "").trim().slice(0, 1000);
    if (!message) {
      return Response.json({ error: "Message is required" }, { status: 400 });
    }

    const result = await sendNotice(env, {
      userIds: body.user_ids,
      targetAll: Boolean(body.target_all),
      message,
      noticeDate: body.notice_date,
      noticeType: body.notice_type,
      sendEmail: body.send_email !== false,
      subject: body.subject,
    });

    if (result.notified_count === 0) {
      return Response.json(
        { error: "Provide at least one numeric user ID or select all users" },
        { status: 400 }
      );
    }

    return Response.json({
      success: true,
      ...result,
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}