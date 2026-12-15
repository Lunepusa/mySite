import { getUser } from "../Auth/GetUser.js";

export async function getSuggestions(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);
  const url = new URL(request.url);

  const statusFilter = url.searchParams.get("status") || "all";
  const isAdmin = !!(
    user && (user.is_admin || user.username?.toLowerCase() === "lunepusa")
  );

  const allowedStatuses = ["open", "completed", "rejected"];
  const whereClause = allowedStatuses.includes(statusFilter)
    ? "WHERE status = ?"
    : "WHERE status IN ('open', 'completed', 'rejected')";

  const stmt = allowedStatuses.includes(statusFilter)
    ? db
        .prepare(
          `SELECT id, tags, description, voters, status, admin_note, created_at
FROM suggestions
           ${whereClause}
           ORDER BY created_at DESC
           LIMIT 200`
        )
        .bind(statusFilter)
    : db.prepare(
        `SELECT id, tags, description, voters, status, admin_note, created_at
FROM suggestions
         ${whereClause}
         ORDER BY created_at DESC
         LIMIT 200`
      );

  const rowsRes = await stmt.all();
  const rawRows = rowsRes.results || [];

  // If admin, resolve the first voter ID on each row to a username
  let userMap = {};
  if (isAdmin && rawRows.length > 0) {
    const firstIds = [
      ...new Set(
        rawRows
          .map((r) => (r.voters || "").split(",")[0]?.trim())
          .filter((id) => id && id !== "0" && /^\d+$/.test(id))
      ),
    ];

    if (firstIds.length > 0) {
      const placeholders = firstIds.map(() => "?").join(",");
      const usersRes = await db
        .prepare(`SELECT id, username FROM users WHERE id IN (${placeholders})`)
        .bind(...firstIds)
        .all();
      for (const u of usersRes.results || []) {
        userMap[String(u.id)] = u.username;
      }
    }
  }

  const currentUserId = user ? String(user.id) : null;

  const suggestions = rawRows.map((row) => {
    const voterList = (row.voters || "")
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    const firstVoter = voterList[0] || "0";
    let submitter = null;
    if (isAdmin) {
      if (firstVoter === "0") {
        submitter = "Anonymous";
      } else {
        submitter = userMap[firstVoter]
          ? `${userMap[firstVoter]} (ID: ${firstVoter})`
          : `User ID: ${firstVoter}`;
      }
    }

    return {
      id: row.id,
      tags: row.tags || "",
      description: row.description || "",
      status: row.status,
      admin_note: row.admin_note || "",
      created_at: row.created_at,
      vote_count: voterList.length,
      has_voted: currentUserId ? voterList.includes(currentUserId) : false,
      ...(isAdmin ? { submitter } : {}),
    };
  });

  return Response.json({ suggestions });
}