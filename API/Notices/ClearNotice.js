import { getUser } from "../Auth/GetUser.js";

export async function clearNotice(request, env) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method Not Allowed" }, { status: 405 });
  }

  const user = await getUser(request, env);
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = env.Db;

  try {
    const body = await request.json();
    const noticeId = Number(body.id);

    if (!Number.isInteger(noticeId) || noticeId <= 0) {
      return Response.json({ error: "Valid notice id is required" }, { status: 400 });
    }

    const uid = String(user.id);

    const updateRes = await db
      .prepare(
        `UPDATE notices
         SET user_ids = TRIM(
           REPLACE(
             ',' || REPLACE(COALESCE(user_ids, ''), ' ', '') || ',',
             ',' || ? || ',',
             ','
           ),
           ','
         )
         WHERE id = ?
           AND (',' || REPLACE(COALESCE(user_ids, ''), ' ', '') || ',') LIKE ('%,' || ? || ',%')`
      )
      .bind(uid, noticeId, uid)
      .run();

    return Response.json({
      success: true,
      cleared: (updateRes.meta?.changes || 0) > 0,
    });
  } catch (err) {
    console.error("Clear notice error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}