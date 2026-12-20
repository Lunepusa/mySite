import { getUser } from "../Auth/GetUser.js";
import { sendNoticeEmails } from "API/Auth/SendNoticeEmails.js";

const isAdminUser = (user) =>
  Boolean(user && (user.is_admin || user.username?.toLowerCase() === "lunepusa"));

export async function createNotice(request, env) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method Not Allowed" }, { status: 405 });
  }

  const user = await getUser(request, env);
  if (!isAdminUser(user)) {
    return Response.json({ error: "Unauthorized" }, { status: 403 });
  }

  const db = env.Db;

  try {
    const body = await request.json();
    const message = String(body.message || "").trim().slice(0, 1000);
    const targetAll = Boolean(body.target_all);
    const shouldSendEmail = body.send_email !== false;

    if (!message) {
      return Response.json({ error: "Message is required" }, { status: 400 });
    }

    let rawIds = [];
    if (targetAll) {
      const { results } = await db.prepare("SELECT id FROM users").all();
      rawIds = (results || []).map((row) => String(row.id));
    } else if (Array.isArray(body.user_ids)) {
      rawIds = body.user_ids.map((id) => String(id).trim());
    } else {
      rawIds = String(body.user_ids || "")
        .split(",")
        .map((id) => id.trim());
    }

    const cleanIds = [...new Set(rawIds.filter((id) => /^\d+$/.test(id)))];
    if (cleanIds.length === 0) {
      return Response.json(
        { error: "Provide at least one numeric user ID or select all users" },
        { status: 400 }
      );
    }

    const parsedDate = Number(body.notice_date);
    const noticeDate =
      Number.isFinite(parsedDate) && parsedDate > 0
        ? Math.floor(parsedDate)
        : Math.floor(Date.now() / 1000);

    const insertRes = await db
      .prepare(
        "INSERT INTO notices (user_ids, notice_date, message) VALUES (?, ?, ?)"
      )
      .bind(cleanIds.join(","), noticeDate, message)
      .run();

    let emailedCount = 0;
    let failedCount = 0;
    let emailError = null;

    if (shouldSendEmail) {
      try {
        const emailResult = await sendNoticeEmails(env, cleanIds, message);
        emailedCount = emailResult.emailedCount;
        failedCount = emailResult.failedCount;
      } catch (err) {
        console.error("Notice email dispatch failed:", err);
        emailError = err.message;
      }
    }

    return Response.json({
      success: true,
      id: insertRes.meta?.last_row_id,
      notified_count: cleanIds.length,
      emailed_count: emailedCount,
      email_failed_count: failedCount,
      email_error: emailError,
    });
  } catch (err) {
    console.error("Create notice error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}