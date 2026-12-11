import { getUser } from "../Auth/GetUser.js";

export async function uploadComplete(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);

  if (!user || !user.is_admin) {
    return Response.json({ code: "AUTH_FAILED" }, { status: 401 });
  }

  const { objectKey, fileType, initialTag } = await request.json();
  const filename = objectKey.split("/").pop();
  const dateMatch = filename.match(/^(\d{8})/);
  const createdDate = dateMatch ? parseInt(dateMatch[1], 10) : 0;

  // Use initialTag from Upload.jsx (already resolved from user.username),
  // or fall back to the authenticated uploader's username
  const rawTags = initialTag || user.username || "lunepusa";
  const baseTags = rawTags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  // Tag as "video" or "photo" based on fileType
  const mediaTypeTag = fileType?.startsWith("video/") ? "video" : "photo";
  const finalTags = [...new Set([...baseTags, mediaTypeTag])].join(",");

  await db
    .prepare(
      `INSERT INTO media (object_key, created_date, caption, tags, is_public, file_type)
       VALUES (?, ?, '', ?, 0, ?)
       ON CONFLICT(object_key) DO UPDATE SET
         file_type = excluded.file_type,
         tags = excluded.tags`
    )
    .bind(objectKey, createdDate, finalTags, fileType)
    .run();

  console.log(`✅ Safe upload complete: ${objectKey} [${finalTags}]`);

  return Response.json({
    success: true,
  });
}