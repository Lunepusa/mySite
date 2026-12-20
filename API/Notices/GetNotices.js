import { getUser } from "../Auth/GetUser.js";

const isAdminUser = (user) =>
  Boolean(user && (user.is_admin || user.username?.toLowerCase() === "lunepusa"));

export async function getNotices(request, env) {
  if (request.method !== "GET") {
    return Response.json({ error: "Method Not Allowed" }, { status: 405 });
  }

  const user = await getUser(request, env);
  if (!user) {
    return Response.json({ notices: [] });
  }

  const db = env.Db;
  const url = new URL(request.url);
  const showAll = url.searchParams.get("all") === "1" && isAdminUser(user);

  try {
    let results;
    if (showAll) {
      ({ results } = await db
        .prepare(
          "SELECT id, user_ids, notice_date, message FROM notices ORDER BY notice_date DESC, id DESC"
        )
        .all());
    } else {
      ({ results } = await db
        .prepare(
          `SELECT id, notice_date, message
           FROM notices
           WHERE (',' || REPLACE(COALESCE(user_ids, ''), ' ', '') || ',') LIKE ('%,' || ? || ',%')
           ORDER BY notice_date DESC, id DESC`
        )
        .bind(String(user.id))
        .all());
    }

    const notices = (results || []).map((row) => ({
      id: row.id,
      date: row.notice_date,
      message: row.message || "",
      ...(showAll ? { user_ids: row.user_ids || "" } : {}),
    }));

    return Response.json({ notices });
  } catch (err) {
    console.error("Get notices error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}