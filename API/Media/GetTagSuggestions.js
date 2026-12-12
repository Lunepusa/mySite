import { getUser } from "../Auth/GetUser.js";

export async function getTagSuggestions(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);

  if (!user || (!user.is_admin && user.username?.toLowerCase() !== "lunepusa")) {
    return Response.json({ code: "UNAUTHORIZED", error: "Admin only" }, { status: 403 });
  }

  const pending = await db
    .prepare(
      `SELECT ts.id, ts.object_key, ts.tag, ts.user_id, ts.username, ts.guest_id, ts.created_at,
              m.tags AS current_tags, m.file_type, m.created_date
       FROM tag_suggestions ts
       LEFT JOIN media m ON m.object_key = ts.object_key
       WHERE ts.status = 'pending'
       ORDER BY ts.created_at ASC
       LIMIT 200`
    )
    .all();

  const contributors = await db
    .prepare(
      `SELECT user_id, username, COUNT(*) AS approved_count
       FROM tag_suggestions
       WHERE status = 'approved' AND user_id IS NOT NULL
       GROUP BY user_id, username
       ORDER BY approved_count DESC`
    )
    .all();

  return Response.json({
    suggestions: pending.results || [],
    contributors: contributors.results || [],
  });
}