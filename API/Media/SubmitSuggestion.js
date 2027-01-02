import { getUser } from "../Auth/GetUser.js";

export async function submitSuggestion(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);

  const body = await request.json();
  const tags = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean).join(",")
    : String(body.tags || "").trim();
  const description = String(body.description || "").trim().slice(0, 1000);

  if (!description && !tags) {
    return Response.json(
      { code: "BAD_INPUT", error: "Please include a description or at least one tag." },
      { status: 400 }
    );
  }

  // Logged-in submitter starts voters with their own ID; logged-out starts with "0"
  const initialVoters = user ? String(user.id) : "0";

  const result = await db
    .prepare(
      `INSERT INTO suggestions (tags, description, voters, status)
       VALUES (?, ?, ?, 'open')`
    )
    .bind(tags, description, initialVoters)
    .run();
  let noticeResult = null;
  const submitter = user ? user.username : "Guest";
    try {
      noticeResult = await sendNotice(env, {
        userIds: [6],
        subject: `New content suggestion from ${submitter}`,
        message: `${submitter} suggested ${description} ${tags} tag(s) /suggestions`,
        noticeType: "admin",
      });
    } catch (err) {
      noticeResult = { error: err?.message || String(err) };
    }

  return Response.json({
    success: true,
    id: result.meta?.last_row_id || null,
  });
}