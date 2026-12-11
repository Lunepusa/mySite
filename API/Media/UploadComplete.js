import { getUser } from "../Auth/GetUser.js";

function getDurationTag(seconds) {
  if (typeof seconds !== "number" || seconds <= 0) return null;
  if (seconds < 60) return "under1min";
  if (seconds < 300) return "1to5min";
  if (seconds < 600) return "5to10min";
  return "over10min";
}

export async function uploadComplete(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);

  if (!user || !user.is_admin) {
    return Response.json({ code: "AUTH_FAILED" }, { status: 401 });
  }

  const { objectKey, fileType, initialTag, duration } = await request.json();
  const filename = objectKey.split("/").pop();
  const dateMatch = filename.match(/^(\d{8})/);
  const createdDate = dateMatch ? parseInt(dateMatch[1], 10) : 0;

  // Preserve full _f tag from Upload.jsx (e.g., "lunepusa_f")
  const fallbackUserTag = `${(user.username || "lunepusa").toLowerCase()}_f`;
  const rawTags = initialTag?.trim() ? initialTag : fallbackUserTag;
  const baseTags = rawTags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const isVideo = fileType?.startsWith("video/");
  const mediaTypeTag = isVideo ? "video" : "photo";
  const validDuration =
    isVideo && typeof duration === "number" && duration > 0
      ? Math.round(duration)
      : null;
  const durationTag = getDurationTag(validDuration);

  const finalTags = [
    ...new Set([
      ...baseTags,
      mediaTypeTag,
      ...(durationTag ? [durationTag] : []),
    ]),
  ].join(",");

  await db
    .prepare(
      `INSERT INTO media (object_key, created_date, caption, tags, is_public, file_type, duration)
       VALUES (?, ?, '', ?, 0, ?, ?)
       ON CONFLICT(object_key) DO UPDATE SET
         file_type = excluded.file_type,
         tags = excluded.tags,
         duration = excluded.duration`
    )
    .bind(objectKey, createdDate, finalTags, fileType, validDuration)
    .run();

  console.log(
    `✅ Safe upload complete: ${objectKey} [${finalTags}] (${validDuration ?? 0}s)`
  );

  return Response.json({
    success: true,
  });
}