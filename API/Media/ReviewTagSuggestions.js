import { getUser } from "../Auth/GetUser.js";

const DEFAULT_TAG_REWARD = 0.05;

export async function reviewTagSuggestion(request, env) {
  const db = env.Db;
  const user = await getUser(request, env);

  if (!user || (!user.is_admin && user.username?.toLowerCase() !== "lunepusa")) {
    return Response.json({ code: "UNAUTHORIZED", error: "Admin only" }, { status: 403 });
  }

  const { ids = [], action, rewardAmount } = await request.json();

  if (!Array.isArray(ids) || ids.length === 0 || !["approve", "reject"].includes(action)) {
    return Response.json(
      { code: "BAD_INPUT", error: "Provide ids array and action ('approve' or 'reject')" },
      { status: 400 }
    );
  }

  const parsedReward = Number(rewardAmount);
  const payoutDollars =
    Number.isFinite(parsedReward) && parsedReward >= 0
      ? Math.round(parsedReward * 100) / 100
      : DEFAULT_TAG_REWARD;
  const payoutCents = Math.round(payoutDollars * 100);

  let totalCreditedCents = 0;

  for (const id of ids) {
    const row = await db
      .prepare(
        "SELECT id, object_key, tag, user_id, username, status FROM tag_suggestions WHERE id = ?"
      )
      .bind(id)
      .first();

    if (!row || row.status !== "pending") continue;

    if (action === "approve") {
      const mediaRow = await db
        .prepare("SELECT tags FROM media WHERE object_key = ?")
        .bind(row.object_key)
        .first();

      if (mediaRow) {
        const current = (mediaRow.tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

        const alreadyHasTag = current.some(
          (t) => t.toLowerCase() === row.tag.toLowerCase()
        );

        if (!alreadyHasTag) {
          const updated = [...current, row.tag].join(", ");
          await db
            .prepare("UPDATE media SET tags = ? WHERE object_key = ?")
            .bind(updated, row.object_key)
            .run();
        }
      }

      // Mark this suggestion approved
      await db
        .prepare(
          "UPDATE tag_suggestions SET status = 'approved', reviewed_at = CURRENT_TIMESTAMP WHERE id = ?"
        )
        .bind(id)
        .run();

      // Clear any duplicate pending suggestions for the same item + tag so they aren't paid twice
      await db
        .prepare(
          "UPDATE tag_suggestions SET status = 'rejected', reviewed_at = CURRENT_TIMESTAMP WHERE object_key = ? AND LOWER(tag) = LOWER(?) AND status = 'pending'"
        )
        .bind(row.object_key, row.tag)
        .run();

      // Add reward cents to the user's JSON wallet (matching checkPayment format)
      if (row.user_id && payoutCents > 0) {
        const targetUser = await db
          .prepare("SELECT wallet FROM users WHERE id = ?")
          .bind(row.user_id)
          .first();

        let walletData = { balance: 0 };
        if (targetUser?.wallet && targetUser.wallet.trim() !== "[]") {
          try {
            const parsed = JSON.parse(targetUser.wallet);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
              walletData = parsed;
            }
          } catch (e) {
            console.error("Invalid wallet JSON:", e);
          }
        }

        walletData.balance = (walletData.balance || 0) + payoutCents;

        await db
          .prepare("UPDATE users SET wallet = ? WHERE id = ?")
          .bind(JSON.stringify(walletData), row.user_id)
          .run();

        totalCreditedCents += payoutCents;
      }
    } else {
      await db
        .prepare(
          "UPDATE tag_suggestions SET status = 'rejected', reviewed_at = CURRENT_TIMESTAMP WHERE id = ?"
        )
        .bind(id)
        .run();
    }
  }

  return Response.json({
    success: true,
    totalCredited: Number((totalCreditedCents / 100).toFixed(2)),
  });
}