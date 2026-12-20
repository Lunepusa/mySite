import { getUser } from "../Auth/GetUser.js";

const isAdminUser = (user) =>
  Boolean(user && (user.is_admin || user.username?.toLowerCase() === "lunepusa"));

export async function deleteNotice(request, env) {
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
    const noticeId = Number(body.id);

    if (!Number.isInteger(noticeId) || noticeId <= 0) {
      return Response.json({ error: "Valid notice id is required" }, { status: 400 });
    }

    await db.prepare("DELETE FROM notices WHERE id = ?").bind(noticeId).run();

    return Response.json({ success: true });
  } catch (err) {
    console.error("Delete notice error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}