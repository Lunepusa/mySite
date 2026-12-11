import { getUser } from "../Auth/GetUser.js";

export async function share(request, env) {
  const db = env.Db;
  const url = new URL(request.url);
  const token = (url.pathname.split("/share/")[1] || "").replace(/\/+$/, "");

  if (!token) {
    return Response.json({ code: "BAD_INPUT", error: "Invalid share link" }, { status: 400 });
  }

  const shareLink = await db
    .prepare("SELECT target_type, target_value FROM share_links WHERE token = ?")
    .bind(token)
    .first();

  if (!shareLink) {
    return Response.json({ code: "NOT_FOUND", error: "Invalid share link" }, { status: 404 });
  }

  const user = await getUser(request, env);

  // Grant permanent access if logged in and it's a date
  if (user && shareLink.target_type === "date") {
    const current = user.purchased_dates || "";
    const dates = current
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);

    if (!dates.includes(shareLink.target_value)) {
      const updated = current
        ? `${current},${shareLink.target_value}`
        : shareLink.target_value;
      await db
        .prepare("UPDATE users SET purchased_dates = ? WHERE id = ?")
        .bind(updated, user.id)
        .run();
    }
  }

  // Fetch only shared content
  let query = "SELECT object_key, created_date, caption, tags, file_type FROM media WHERE 1=1";
  const binds = [];

  if (shareLink.target_type === "date") {
    query += " AND created_date = ?";
    binds.push(parseInt(shareLink.target_value, 10));
  } else if (shareLink.target_type === "media") {
    query += " AND object_key = ?";
    binds.push(shareLink.target_value);
  }

  query += " ORDER BY created_date DESC, id DESC LIMIT 100";

  const mediaList = await db
    .prepare(query)
    .bind(...binds)
    .all();

  const media = mediaList.results.map((row) => ({
    key: row.object_key,
    date: row.created_date ? String(row.created_date).replace(".0", "") : "Unknown",
    caption: row.caption || "",
    tags: row.tags || "",
    isVideo: row.file_type?.startsWith("video/") || false,
  }));

  return Response.json({
    media,
    date: shareLink.target_type === "date" ? shareLink.target_value : null,
  });
}