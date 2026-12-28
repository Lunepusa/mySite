import { getUser } from "API/Auth/GetUser.js";
import { sendNotice } from "API/Notices/CreateNotice.js";

export async function suggestTags(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);

  const { object_key, tags = [], guest_id = null } = await request.json();

  if (!object_key || !Array.isArray(tags) || tags.length === 0) {
    return Response.json(
      { code: "BAD_INPUT", error: "Missing object_key or tags" },
      { status: 400 }
    );
  }

  const mediaRow = await db
    .prepare("SELECT tags FROM media WHERE object_key = ?")
    .bind(object_key)
    .first();

  if (!mediaRow) {
    return Response.json(
      { code: "NOT_FOUND", error: "Media item not found" },
      { status: 404 }
    );
  }

  const existingTags = new Set(
    (mediaRow.tags || "")
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
  );

  const cleanTags = [
    ...new Set(
      tags
        .map((t) => String(t).trim())
        .filter((t) => t && !existingTags.has(t.toLowerCase()))
    ),
  ];

  if (cleanTags.length === 0) {
    return Response.json({
      success: true,
      added: 0,
      message: "Those tags are already on this item!",
    });
  }

  let added = 0;

  for (const tag of cleanTags) {
    const duplicate = user
      ? await db
          .prepare(
            "SELECT id FROM tag_suggestions WHERE object_key = ? AND LOWER(tag) = LOWER(?) AND user_id = ? AND status = 'pending'"
          )
          .bind(object_key, tag, user.id)
          .first()
      : guest_id
      ? await db
          .prepare(
            "SELECT id FROM tag_suggestions WHERE object_key = ? AND LOWER(tag) = LOWER(?) AND guest_id = ? AND status = 'pending'"
          )
          .bind(object_key, tag, guest_id)
          .first()
      : null;

    if (duplicate) continue;

    await db
      .prepare(
        "INSERT INTO tag_suggestions (object_key, tag, user_id, username, guest_id) VALUES (?, ?, ?, ?, ?)"
      )
      .bind(
        object_key,
        tag,
        user ? user.id : null,
        user ? user.username : "Guest",
        user ? null : guest_id
      )
      .run();

    added++;
  }

  let noticeResult = null;
  if (added > 0) {
    const submitter = user ? user.username : "Guest";
    try {
      noticeResult = await sendNotice(env, {
        userIds: [6],
        subject: `New tag suggestion (${added}) from ${submitter}`,
        message: `${submitter} suggested ${added} tag(s) /Profile#collapse-tagsuggestionsadminonly`,
        noticeType: "admin",
      });
    } catch (err) {
      noticeResult = { error: err?.message || String(err) };
    }
  }

  return Response.json({
    success: true,
    added,
    noticeResult,
  });

}