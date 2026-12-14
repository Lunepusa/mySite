import { getUser } from "../Auth/GetUser.js";

export async function purgeDelete(request, env) {
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const user = await getUser(request, env);
  if (!user || !user.is_admin) {
    return Response.json({ error: "Unauthorized" }, { status: 403 });
  }

  const bucket = env.Media;
  const db = env.Db;

  try {
    // 1. Find all rows that might have the delete tag
    const { results } = await db
      .prepare("SELECT * FROM media WHERE tags LIKE '%delete%'")
      .all();

    let deletedCount = 0;

    for (const row of results) {
      // 2. Double check it's the exact tag "delete"
      const tags = row.tags
        ? row.tags.split(",").map((t) => t.trim().toLowerCase())
        : [];

      if (tags.includes("delete")) {
        // 3. Delete the main file from R2
        await bucket.delete(row.object_key);

        // 4. If it's a video, delete both flat .jpg and legacy _thumb.jpg
        if (row.file_type && row.file_type.startsWith("video/")) {
          const baseKey = row.object_key.replace(/\.[^/.]+$/, "");
          await bucket.delete(`${baseKey}.jpg`);
          await bucket.delete(`${baseKey}_thumb.jpg`);
        }

        // 5. Delete the row from D1
        await db
          .prepare("DELETE FROM media WHERE object_key = ?")
          .bind(row.object_key)
          .run();

        deletedCount++;
      }
    }

    return Response.json({ success: true, deleted: deletedCount });
  } catch (err) {
    console.error("Purge delete error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}