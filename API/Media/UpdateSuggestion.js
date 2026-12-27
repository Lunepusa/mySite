import { getUser } from "API/Auth/GetUser.js";
import { sendNotice } from "API/Notices/CreateNotice.js";

export async function updateSuggestion(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);

  const isAdmin = !!(
    user && (user.is_admin || user.username?.toLowerCase() === "lunepusa")
  );
  if (!isAdmin) {
    return Response.json(
      { code: "UNAUTHORIZED", error: "Admin only" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const suggestionId = Number(body.suggestion_id);
  const action = body.action;
  const note = String(body.admin_note || "").trim();

  if (
    !suggestionId ||
    !["complete", "reject_comment", "delete"].includes(action)
  ) {
    return Response.json(
      { code: "BAD_INPUT", error: "Invalid suggestion_id or action" },
      { status: 400 }
    );
  }

  if (action === "delete") {
    await db
      .prepare("DELETE FROM suggestions WHERE id = ?")
      .bind(suggestionId)
      .run();
    return Response.json({ success: true, deleted: true });
  }

  if (!note) {
    return Response.json(
      {
        code: "BAD_INPUT",
        error:
          action === "complete"
            ? "Add a link (or note + link) before marking as made."
            : "Add a short comment explaining why, or use Remove.",
      },
      { status: 400 }
    );
  }

  const suggestion = await db
    .prepare("SELECT voters, description, tags FROM suggestions WHERE id = ?")
    .bind(suggestionId)
    .first();

  if (!suggestion) {
    return Response.json(
      { code: "NOT_FOUND", error: "Suggestion not found" },
      { status: 404 }
    );
  }

  const nextStatus = action === "complete" ? "completed" : "rejected";

  await db
    .prepare("UPDATE suggestions SET status = ?, admin_note = ? WHERE id = ?")
    .bind(nextStatus, note, suggestionId)
    .run();

  const voterIds = (suggestion.voters || "")
    .split(",")
    .map((id) => Number(id.trim()))
    .filter((id) => Number.isInteger(id) && id > 0);

  if (voterIds.length > 0) {
    const isCompleted = nextStatus === "completed";
    const summary =
      suggestion.description || suggestion.tags || `Suggestion #${suggestionId}`;

    const title = isCompleted
      ? "A suggestion you voted on was made!"
      : "Update on a suggestion you voted on";

    const message = isCompleted
      ? `"${summary}" is done! ${note}`
      : `"${summary}" was declined: ${note}`;

await sendNotice(env, {
  userIds: voterIds,
  message,
  noticeType: isCompleted ? "suggestion_created" : "suggestion_rejected",
  subject: isCompleted
    ? "A suggestion you voted on was made!"
    : "Update on a suggestion you voted on",
});
  }

  return Response.json({ success: true });
}