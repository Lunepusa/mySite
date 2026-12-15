import { getUser } from "../Auth/GetUser.js";

export async function voteSuggestion(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);

  if (!user) {
    return Response.json(
      { code: "UNAUTHORIZED", error: "Log in to vote on suggestions" },
      { status: 401 }
    );
  }

  const body = await request.json();
  const suggestionId = Number(body.suggestion_id);
  if (!suggestionId) {
    return Response.json(
      { code: "BAD_INPUT", error: "Missing suggestion_id" },
      { status: 400 }
    );
  }

  const row = await db
    .prepare("SELECT voters FROM suggestions WHERE id = ?")
    .bind(suggestionId)
    .first();

  if (!row) {
    return Response.json(
      { code: "NOT_FOUND", error: "Suggestion not found" },
      { status: 404 }
    );
  }

  const userIdStr = String(user.id);
  let voterList = (row.voters || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

  let voted = false;
  if (voterList.includes(userIdStr)) {
    voterList = voterList.filter((v) => v !== userIdStr);
    voted = false;
  } else {
    voterList.push(userIdStr);
    voted = true;
  }

  await db
    .prepare("UPDATE suggestions SET voters = ? WHERE id = ?")
    .bind(voterList.join(","), suggestionId)
    .run();

  return Response.json({
    success: true,
    voted,
    vote_count: voterList.length,
  });
}