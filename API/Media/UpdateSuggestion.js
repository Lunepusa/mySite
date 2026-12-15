import { getUser } from "../Auth/GetUser.js";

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

  if (!suggestionId || !["complete", "reject_comment", "delete"].includes(action)) {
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

  const nextStatus = action === "complete" ? "completed" : "rejected";

  await db
    .prepare("UPDATE suggestions SET status = ?, admin_note = ? WHERE id = ?")
    .bind(nextStatus, note, suggestionId)
    .run();

  return Response.json({ success: true });
}