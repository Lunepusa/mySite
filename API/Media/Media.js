import { getUser } from "../Auth/GetUser.js";

export async function media(request, env) {
  const db = env.Db;
  const url = new URL(request.url);
  const offset = parseInt(url.searchParams.get("offset") || "0", 10);
  const limit = parseInt(url.searchParams.get("limit") || "100", 10);
  const q = url.searchParams.get("q") || "";
  const sort = url.searchParams.get("sort") || "newest";

  const user = await getUser(request, env);

  const whereConditions = [];
  const binds = [];

  const buildTermClause = (term) => {
    const lowerTerm = term.toLowerCase();
    const pattern = `%${lowerTerm}%`;
    binds.push(pattern, pattern, pattern, lowerTerm, lowerTerm);
    return `(LOWER(tags) LIKE ? OR LOWER(caption) LIKE ? OR CAST(created_date AS TEXT) LIKE ? OR (file_type LIKE 'video%' AND ? = 'video') OR (file_type LIKE 'image%' AND ? = 'photo'))`;
  };

  if (q.trim()) {
    const deurl = q
      .replaceAll("%7E", "~")
      .replaceAll("%2B", "+")
      .replaceAll("%2D", "-");

    const orGroupsRaw = deurl.trim().split("~");
    const orGroups = [];
    const excludeGroups = [];

    orGroupsRaw.forEach((rawGroup) => {
      let isExclude = false;
      let group = rawGroup.trim();
      if (group.startsWith("-")) {
        isExclude = true;
        group = group.slice(1).trim();
      }

      const andTerms = group
        .split("+")
        .map((t) => t.trim())
        .filter(Boolean);

      if (andTerms.length === 0) return;

      if (isExclude) {
        excludeGroups.push(andTerms);
      } else {
        orGroups.push(andTerms);
      }
    });

    const orClauses = orGroups.map((group) => {
      const andClauses = group.map((term) => buildTermClause(term));
      return `(${andClauses.join(" AND ")})`;
    });

    if (orClauses.length > 0) {
      whereConditions.push(`(${orClauses.join(" OR ")})`);
    }

    excludeGroups.forEach((group) => {
      const excludeClauses = group.map(
        (term) => `NOT ${buildTermClause(term)}`
      );
      whereConditions.push(`(${excludeClauses.join(" AND ")})`);
    });
  }

  if (user?.username !== "lunepusa") {
    let hideClause = "tags NOT LIKE '%hidden%'";

    const dates = (user?.purchased_dates || "")
      .split(",")
      .map((d) => d.trim())
      .filter((d) => d.length > 0);

    if (dates.length > 0) {
      const placeholders = dates.map(() => "?").join(",");
      const purchaseMatch = `TRIM(REPLACE(CAST(created_date AS TEXT), '.0', '')) IN (${placeholders})`;
      hideClause = `(${hideClause} OR ${purchaseMatch})`;
      binds.push(...dates);
    }

    whereConditions.push(hideClause);
  }

  // Count comma-separated tags (0 if NULL/empty)
  const tagCountExpr = `CASE WHEN tags IS NULL OR TRIM(tags, ', ') = '' THEN 0 ELSE LENGTH(TRIM(tags, ', ')) - LENGTH(REPLACE(TRIM(tags, ', '), ',', '')) + 1 END`;

  const orderByMap = {
    newest: "CAST(created_date AS INTEGER) DESC, object_key DESC",
    oldest: "CAST(created_date AS INTEGER) ASC, object_key ASC",
    least_tags: `${tagCountExpr} ASC, CAST(created_date AS INTEGER) DESC, object_key DESC`,
    most_tags: `${tagCountExpr} DESC, CAST(created_date AS INTEGER) DESC, object_key DESC`,
  };
  const orderByClause = orderByMap[sort] || orderByMap.newest;

  let query = `
SELECT object_key, created_date, caption, tags, file_type, duration
FROM media`;

  if (whereConditions.length > 0) {
    query += ` WHERE ` + whereConditions.join(" AND ");
  }

  query += ` ORDER BY ${orderByClause} LIMIT ? OFFSET ?`;
  binds.push(limit, offset);

  const mediaList = await db
    .prepare(query)
    .bind(...binds)
    .all();

  const mappedMedia = mediaList.results.map((row) => ({
    key: row.object_key,
    date: row.created_date
      ? String(row.created_date).replace(".0", "")
      : "Unknown",
    caption: row.caption || "",
    tags: row.tags || "",
    type: row.file_type,
    isVideo: row.file_type?.startsWith("video/") || false,
    duration: row.duration || null,
  }));

  return Response.json({
    media: mappedMedia,
  });
}