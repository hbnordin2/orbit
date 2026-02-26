import { Hono } from "hono";
import type { Env } from "./types.js";

const rest = new Hono<{ Bindings: Env }>();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function paginationParams(c: { req: { query: (k: string) => string | undefined } }) {
  const page = Math.max(1, parseInt(c.req.query("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "20", 10)));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function paginationParamsDefault50(c: { req: { query: (k: string) => string | undefined } }) {
  const page = Math.max(1, parseInt(c.req.query("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "50", 10)));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

// ===========================================================================
// COMPANIES
// ===========================================================================

rest.get("/api/companies", async (c) => {
  try {
    const { page, limit, offset } = paginationParams(c);
    const search = c.req.query("search");
    const industry = c.req.query("industry");
    const planTier = c.req.query("plan_tier");
    const status = c.req.query("status");
    const country = c.req.query("country");
    const sort = c.req.query("sort") || "name";
    const order = c.req.query("order") === "desc" ? "DESC" : "ASC";

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search}%`, `%${search}%`);
      conditions.push(`(c.name LIKE ? OR c.domain LIKE ?)`);
    }
    if (industry) {
      params.push(industry);
      conditions.push(`c.industry = ?`);
    }
    if (planTier) {
      params.push(planTier);
      conditions.push(`c.plan_tier = ?`);
    }
    if (status) {
      params.push(status);
      conditions.push(`c.status = ?`);
    }
    if (country) {
      params.push(country);
      conditions.push(`c.country = ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const allowedSorts: Record<string, string> = {
      name: "c.name",
      health_score: "c.health_score",
      mrr: "c.mrr",
      created_at: "c.created_at",
      updated_at: "c.updated_at",
      employee_count: "c.employee_count",
    };
    const sortCol = allowedSorts[sort] || "c.name";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM companies c ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM contacts ct WHERE ct.company_id = c.id) AS contact_count
       FROM companies c
       ${where}
       ORDER BY ${sortCol} ${order}
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/companies error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.get("/api/companies/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const result = await c.env.DB.prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM contacts ct WHERE ct.company_id = c.id) AS contact_count
       FROM companies c
       WHERE c.id = ?`,
    )
      .bind(id)
      .first();

    if (!result) {
      return c.json({ error: "Company not found" }, 404);
    }

    return c.json(result);
  } catch (err) {
    console.error("GET /api/companies/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.patch("/api/companies/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const allowed = ["health_score", "plan_tier", "status"];
    const setClauses: string[] = [];
    const params: unknown[] = [];

    for (const field of allowed) {
      if (body[field] !== undefined) {
        params.push(body[field]);
        setClauses.push(`${field} = ?`);
      }
    }

    if (setClauses.length === 0) {
      return c.json({ error: "No valid fields to update" }, 400);
    }

    setClauses.push("updated_at = datetime('now')");
    params.push(id);
    const result = await c.env.DB.prepare(
      `UPDATE companies SET ${setClauses.join(", ")} WHERE id = ? RETURNING *`,
    )
      .bind(...params)
      .first();

    if (!result) {
      return c.json({ error: "Company not found" }, 404);
    }

    return c.json(result);
  } catch (err) {
    console.error("PATCH /api/companies/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// CONTACTS
// ===========================================================================

rest.get("/api/contacts", async (c) => {
  try {
    const { page, limit, offset } = paginationParams(c);
    const search = c.req.query("search");
    const companyId = c.req.query("company_id");
    const role = c.req.query("role");

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search}%`, `%${search}%`);
      conditions.push(`(ct.name LIKE ? OR ct.email LIKE ?)`);
    }
    if (companyId) {
      params.push(companyId);
      conditions.push(`ct.company_id = ?`);
    }
    if (role) {
      params.push(role);
      conditions.push(`ct.role = ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM contacts ct ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT ct.*, co.name AS company_name
       FROM contacts ct
       LEFT JOIN companies co ON co.id = ct.company_id
       ${where}
       ORDER BY ct.created_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/contacts error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.get("/api/contacts/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const result = await c.env.DB.prepare(
      `SELECT ct.*, co.name AS company_name
       FROM contacts ct
       LEFT JOIN companies co ON co.id = ct.company_id
       WHERE ct.id = ?`,
    )
      .bind(id)
      .first();

    if (!result) {
      return c.json({ error: "Contact not found" }, 404);
    }

    return c.json(result);
  } catch (err) {
    console.error("GET /api/contacts/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// CONVERSATIONS
// ===========================================================================

rest.get("/api/conversations", async (c) => {
  try {
    const { page, limit, offset } = paginationParams(c);
    const search = c.req.query("search");
    const companyId = c.req.query("company_id");
    const source = c.req.query("source");
    const sentimentMin = c.req.query("sentiment_min");
    const sentimentMax = c.req.query("sentiment_max");
    const dateFrom = c.req.query("date_from");
    const dateTo = c.req.query("date_to");

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(cv.transcript_text LIKE ? OR cv.title LIKE ?)`);
      params.push(`%${search}%`);
    }
    if (companyId) {
      params.push(companyId);
      conditions.push(`cv.company_id = ?`);
    }
    if (source) {
      params.push(source);
      conditions.push(`cv.source = ?`);
    }
    if (sentimentMin) {
      params.push(parseFloat(sentimentMin));
      conditions.push(`cv.sentiment_score >= ?`);
    }
    if (sentimentMax) {
      params.push(parseFloat(sentimentMax));
      conditions.push(`cv.sentiment_score <= ?`);
    }
    if (dateFrom) {
      params.push(dateFrom);
      conditions.push(`cv.recorded_at >= ?`);
    }
    if (dateTo) {
      params.push(dateTo);
      conditions.push(`cv.recorded_at <= ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM conversations cv ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT cv.*, co.name AS company_name
       FROM conversations cv
       LEFT JOIN companies co ON co.id = cv.company_id
       ${where}
       ORDER BY cv.recorded_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/conversations error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.get("/api/conversations/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const conversation = await c.env.DB.prepare(
      `SELECT cv.*, co.name AS company_name
       FROM conversations cv
       LEFT JOIN companies co ON co.id = cv.company_id
       WHERE cv.id = ?`,
    )
      .bind(id)
      .first();

    if (!conversation) {
      return c.json({ error: "Conversation not found" }, 404);
    }

    const quotes = await c.env.DB.prepare(
      `SELECT * FROM conversation_quotes
       WHERE conversation_id = ?
       ORDER BY timestamp_seconds ASC`,
    )
      .bind(id)
      .all();

    return c.json({ ...conversation, quotes: quotes.results });
  } catch (err) {
    console.error("GET /api/conversations/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// QUOTES
// ===========================================================================

rest.get("/api/quotes", async (c) => {
  try {
    const { page, limit, offset } = paginationParams(c);
    const companyId = c.req.query("company_id");
    const sentiment = c.req.query("sentiment");
    const isStarred = c.req.query("is_starred");
    const search = c.req.query("search");

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (companyId) {
      params.push(companyId);
      conditions.push(`q.company_id = ?`);
    }
    if (sentiment) {
      params.push(sentiment);
      conditions.push(`q.sentiment = ?`);
    }
    if (isStarred !== undefined && isStarred !== null) {
      params.push(isStarred === "true" ? 1 : 0);
      conditions.push(`q.is_starred = ?`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`q.quote_text LIKE ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM conversation_quotes q ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT q.*, co.name AS company_name, cv.title AS conversation_title
       FROM conversation_quotes q
       LEFT JOIN companies co ON co.id = q.company_id
       LEFT JOIN conversations cv ON cv.id = q.conversation_id
       ${where}
       ORDER BY q.created_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/quotes error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.patch("/api/quotes/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    if (body.is_starred === undefined) {
      return c.json({ error: "is_starred field required" }, 400);
    }

    const result = await c.env.DB.prepare(
      `UPDATE conversation_quotes SET is_starred = ? WHERE id = ? RETURNING *`,
    )
      .bind(body.is_starred ? 1 : 0, id)
      .first();

    if (!result) {
      return c.json({ error: "Quote not found" }, 404);
    }

    return c.json(result);
  } catch (err) {
    console.error("PATCH /api/quotes/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// FEEDBACK
// ===========================================================================

rest.get("/api/feedback", async (c) => {
  try {
    const { page, limit, offset } = paginationParams(c);
    const status = c.req.query("status");
    const priority = c.req.query("priority");
    const companyId = c.req.query("company_id");
    const category = c.req.query("category");

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (status) {
      params.push(status);
      conditions.push(`f.status = ?`);
    }
    if (priority) {
      params.push(priority);
      conditions.push(`f.priority = ?`);
    }
    if (companyId) {
      params.push(companyId);
      conditions.push(`f.company_id = ?`);
    }
    if (category) {
      params.push(category);
      conditions.push(`f.category = ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM feedback_items f ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT f.*, co.name AS company_name
       FROM feedback_items f
       LEFT JOIN companies co ON co.id = f.company_id
       ${where}
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/feedback error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.patch("/api/feedback/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const allowed = ["status", "priority"];
    const setClauses: string[] = [];
    const params: unknown[] = [];

    for (const field of allowed) {
      if (body[field] !== undefined) {
        params.push(body[field]);
        setClauses.push(`${field} = ?`);
      }
    }

    if (setClauses.length === 0) {
      return c.json({ error: "No valid fields to update" }, 400);
    }

    setClauses.push("updated_at = datetime('now')");
    params.push(id);
    const result = await c.env.DB.prepare(
      `UPDATE feedback_items SET ${setClauses.join(", ")} WHERE id = ? RETURNING *`,
    )
      .bind(...params)
      .first();

    if (!result) {
      return c.json({ error: "Feedback item not found" }, 404);
    }

    return c.json(result);
  } catch (err) {
    console.error("PATCH /api/feedback/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.post("/api/feedback", async (c) => {
  try {
    const body = await c.req.json();

    const required = ["title", "description", "company_id"];
    for (const field of required) {
      if (!body[field]) {
        return c.json({ error: `${field} is required` }, 400);
      }
    }

    const id = crypto.randomUUID();
    const result = await c.env.DB.prepare(
      `INSERT INTO feedback_items (id, title, description, status, priority, category, company_id, contact_id, vote_count, theme_tags, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, datetime('now'), datetime('now'))
       RETURNING *`,
    )
      .bind(
        id,
        body.title,
        body.description,
        body.status || "new",
        body.priority || "P2",
        body.category || "general",
        body.company_id,
        body.contact_id || null,
        JSON.stringify(body.theme_tags || []),
      )
      .first();

    return c.json(result, 201);
  } catch (err) {
    console.error("POST /api/feedback error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// FEATURE REQUESTS
// ===========================================================================

rest.get("/api/features", async (c) => {
  try {
    const { page, limit, offset } = paginationParams(c);
    const status = c.req.query("status");

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (status) {
      params.push(status);
      conditions.push(`fr.status = ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM feature_requests fr ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT fr.*,
        CAST((SELECT COUNT(*) FROM feature_request_votes v WHERE v.feature_request_id = fr.id) AS INTEGER) AS vote_count
       FROM feature_requests fr
       ${where}
       ORDER BY fr.mention_count DESC, fr.created_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/features error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.get("/api/features/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const feature = await c.env.DB.prepare(
      `SELECT fr.*,
        CAST((SELECT COUNT(*) FROM feature_request_votes v WHERE v.feature_request_id = fr.id) AS INTEGER) AS vote_count
       FROM feature_requests fr
       WHERE fr.id = ?`,
    )
      .bind(id)
      .first();

    if (!feature) {
      return c.json({ error: "Feature request not found" }, 404);
    }

    const companies = await c.env.DB.prepare(
      `SELECT DISTINCT co.id, co.name, co.logo_url, co.plan_tier
       FROM feature_request_votes v
       JOIN companies co ON co.id = v.company_id
       WHERE v.feature_request_id = ?
       ORDER BY co.name`,
    )
      .bind(id)
      .all();

    return c.json({ ...feature, companies: companies.results });
  } catch (err) {
    console.error("GET /api/features/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// NOTES
// ===========================================================================

rest.get("/api/notes", async (c) => {
  try {
    const { page, limit, offset } = paginationParams(c);
    const search = c.req.query("search");
    const companyId = c.req.query("company_id");
    const isPinned = c.req.query("is_pinned");

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search}%`, `%${search}%`);
      conditions.push(`(n.title LIKE ? OR n.content_markdown LIKE ?)`);
    }
    if (companyId) {
      params.push(companyId);
      conditions.push(`n.company_id = ?`);
    }
    if (isPinned !== undefined && isPinned !== null) {
      params.push(isPinned === "true" ? 1 : 0);
      conditions.push(`n.is_pinned = ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM notes n ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT n.*, co.name AS company_name
       FROM notes n
       LEFT JOIN companies co ON co.id = n.company_id
       ${where}
       ORDER BY n.is_pinned DESC, n.updated_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/notes error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.get("/api/notes/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const result = await c.env.DB.prepare(
      `SELECT n.*, co.name AS company_name
       FROM notes n
       LEFT JOIN companies co ON co.id = n.company_id
       WHERE n.id = ?`,
    )
      .bind(id)
      .first();

    if (!result) {
      return c.json({ error: "Note not found" }, 404);
    }

    return c.json(result);
  } catch (err) {
    console.error("GET /api/notes/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.post("/api/notes", async (c) => {
  try {
    const body = await c.req.json();

    if (!body.title) {
      return c.json({ error: "title is required" }, 400);
    }

    const id = crypto.randomUUID();
    const result = await c.env.DB.prepare(
      `INSERT INTO notes (id, title, content_html, content_markdown, company_id, contact_id, author_name, tags, is_pinned, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
       RETURNING *`,
    )
      .bind(
        id,
        body.title,
        body.content_html || "",
        body.content_markdown || "",
        body.company_id || null,
        body.contact_id || null,
        body.author_name || "Unknown",
        JSON.stringify(body.tags || []),
        body.is_pinned ? 1 : 0,
      )
      .first();

    return c.json(result, 201);
  } catch (err) {
    console.error("POST /api/notes error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.patch("/api/notes/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const setClauses: string[] = [];
    const params: unknown[] = [];

    if (body.title !== undefined) {
      params.push(body.title);
      setClauses.push("title = ?");
    }
    if (body.content_html !== undefined) {
      params.push(body.content_html);
      setClauses.push("content_html = ?");
    }
    if (body.content_markdown !== undefined) {
      params.push(body.content_markdown);
      setClauses.push("content_markdown = ?");
    }
    if (body.tags !== undefined) {
      params.push(JSON.stringify(body.tags));
      setClauses.push("tags = ?");
    }
    if (body.is_pinned !== undefined) {
      params.push(body.is_pinned ? 1 : 0);
      setClauses.push("is_pinned = ?");
    }

    if (setClauses.length === 0) {
      return c.json({ error: "No valid fields to update" }, 400);
    }

    setClauses.push("updated_at = datetime('now')");
    params.push(id);
    const result = await c.env.DB.prepare(
      `UPDATE notes SET ${setClauses.join(", ")} WHERE id = ? RETURNING *`,
    )
      .bind(...params)
      .first();

    if (!result) {
      return c.json({ error: "Note not found" }, 404);
    }

    return c.json(result);
  } catch (err) {
    console.error("PATCH /api/notes/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.delete("/api/notes/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const result = await c.env.DB.prepare(
      "DELETE FROM notes WHERE id = ? RETURNING id",
    )
      .bind(id)
      .first();

    if (!result) {
      return c.json({ error: "Note not found" }, 404);
    }

    return c.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/notes/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// MEDIA
// ===========================================================================

rest.get("/api/media", async (c) => {
  try {
    const { page, limit, offset } = paginationParams(c);
    const mimeType = c.req.query("mime_type");
    const companyId = c.req.query("company_id");
    const conversationId = c.req.query("conversation_id");

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (mimeType) {
      params.push(`${mimeType}%`);
      conditions.push(`m.mime_type LIKE ?`);
    }
    if (companyId) {
      params.push(companyId);
      conditions.push(`m.company_id = ?`);
    }
    if (conversationId) {
      params.push(conversationId);
      conditions.push(`m.conversation_id = ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM media_files m ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT m.*, co.name AS company_name
       FROM media_files m
       LEFT JOIN companies co ON co.id = m.company_id
       ${where}
       ORDER BY m.created_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/media error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.get("/api/media/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const result = await c.env.DB.prepare(
      `SELECT m.*, co.name AS company_name
       FROM media_files m
       LEFT JOIN companies co ON co.id = m.company_id
       WHERE m.id = ?`,
    )
      .bind(id)
      .first();

    if (!result) {
      return c.json({ error: "Media file not found" }, 404);
    }

    return c.json(result);
  } catch (err) {
    console.error("GET /api/media/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.post("/api/media", async (c) => {
  try {
    const body = await c.req.json();

    const required = ["filename", "original_name", "mime_type", "size_bytes", "url"];
    for (const field of required) {
      if (!body[field]) {
        return c.json({ error: `${field} is required` }, 400);
      }
    }

    const id = crypto.randomUUID();
    const result = await c.env.DB.prepare(
      `INSERT INTO media_files (id, filename, original_name, mime_type, size_bytes, url, thumbnail_url, company_id, conversation_id, tags, uploaded_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
       RETURNING *`,
    )
      .bind(
        id,
        body.filename,
        body.original_name,
        body.mime_type,
        body.size_bytes,
        body.url,
        body.thumbnail_url || null,
        body.company_id || null,
        body.conversation_id || null,
        JSON.stringify(body.tags || []),
        body.uploaded_by || "system",
      )
      .first();

    return c.json(result, 201);
  } catch (err) {
    console.error("POST /api/media error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// ACTIVITY FEED
// ===========================================================================

rest.get("/api/activity", async (c) => {
  try {
    const { page, limit, offset } = paginationParamsDefault50(c);
    const eventType = c.req.query("event_type");
    const companyId = c.req.query("company_id");

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (eventType) {
      params.push(eventType);
      conditions.push(`af.event_type = ?`);
    }
    if (companyId) {
      params.push(companyId);
      conditions.push(`af.company_id = ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM activity_feed af ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT af.*, co.name AS company_name
       FROM activity_feed af
       LEFT JOIN companies co ON co.id = af.company_id
       ${where}
       ORDER BY af.created_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/activity error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// AI QUERIES
// ===========================================================================

rest.get("/api/ai/queries", async (c) => {
  try {
    const result = await c.env.DB.prepare(
      `SELECT * FROM ai_queries WHERE is_saved = 1 ORDER BY last_run_at DESC, created_at DESC`,
    ).all();

    return c.json({ data: result.results });
  } catch (err) {
    console.error("GET /api/ai/queries error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.post("/api/ai/query", async (c) => {
  try {
    const body = await c.req.json();

    if (!body.query_text) {
      return c.json({ error: "query_text is required" }, 400);
    }

    // Simulate AI response with realistic fake data
    const fakeResponses: Record<string, string> = {
      default:
        "Based on analysis of your customer data, here are the key insights:\n\n" +
        "1. **Customer Sentiment**: Overall sentiment across recent conversations is positive (0.62 avg), " +
        "with enterprise customers showing the highest satisfaction.\n\n" +
        "2. **Top Feature Requests**: API improvements, better reporting dashboards, and mobile app support " +
        "are the most frequently mentioned features across 12 customer conversations.\n\n" +
        "3. **At-Risk Accounts**: 3 accounts show declining health scores over the past 30 days, " +
        "primarily due to reduced engagement and unresolved support tickets.\n\n" +
        "4. **Growth Opportunities**: 8 prospect accounts have been actively engaged in the past 2 weeks, " +
        "with 3 showing strong buying signals based on conversation analysis.",
    };

    const responseText = fakeResponses.default;

    // Save the query
    const id = crypto.randomUUID();
    await c.env.DB.prepare(
      `INSERT INTO ai_queries (id, query_text, last_response_summary, is_saved, run_count, last_run_at, created_by, created_at)
       VALUES (?, ?, ?, ?, 1, datetime('now'), ?, datetime('now'))`,
    )
      .bind(
        id,
        body.query_text,
        responseText.substring(0, 200),
        body.save ? 1 : 0,
        body.created_by || "user",
      )
      .run();

    return c.json({
      id,
      query_text: body.query_text,
      response: responseText,
      sources: [
        { type: "conversation", id: "conv-001", title: "Q4 Review with Acme Corp" },
        { type: "feedback", id: "fb-012", title: "API rate limiting concerns" },
        { type: "note", id: "note-005", title: "Enterprise expansion notes" },
      ],
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error("POST /api/ai/query error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// REPORTS
// ===========================================================================

rest.get("/api/reports/health-trends", async (c) => {
  try {
    const days = parseInt(c.req.query("days") || "90", 10);

    // Aggregate health scores by date — uses activity_feed events for health_changed,
    // and falls back to company current scores for the trend line
    const result = await c.env.DB.prepare(`
      WITH RECURSIVE date_range(date) AS (
        SELECT date(datetime('now', ?))
        UNION ALL
        SELECT date(date, '+1 day')
        FROM date_range
        WHERE date < date('now')
      ),
      daily_health AS (
        SELECT
          date(af.created_at) AS date,
          CAST(ROUND(AVG(CAST(json_extract(af.metadata, '$.new_score') AS REAL))) AS INTEGER) AS avg_health
        FROM activity_feed af
        WHERE af.event_type = 'health_changed'
          AND af.created_at >= datetime('now', ?)
        GROUP BY date(af.created_at)
      )
      SELECT
        d.date,
        COALESCE(dh.avg_health, (SELECT CAST(ROUND(AVG(health_score)) AS INTEGER) FROM companies WHERE status = 'active')) AS avg_health_score
      FROM date_range d
      LEFT JOIN daily_health dh ON dh.date = d.date
      ORDER BY d.date
    `)
      .bind(`-${days} days`, `-${days} days`)
      .all();

    // Also compute current distribution
    const distribution = await c.env.DB.prepare(`
      SELECT
        CASE
          WHEN health_score >= 80 THEN 'healthy'
          WHEN health_score >= 50 THEN 'at_risk'
          ELSE 'critical'
        END AS bucket,
        COUNT(*) AS count
      FROM companies
      WHERE status = 'active'
      GROUP BY bucket
      ORDER BY bucket
    `).all();

    return c.json({
      trend: result.results,
      distribution: distribution.results,
    });
  } catch (err) {
    console.error("GET /api/reports/health-trends error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.get("/api/reports/nps", async (c) => {
  try {
    const days = parseInt(c.req.query("days") || "90", 10);

    // Derive NPS from sentiment_score on conversations:
    // sentiment > 0.3 = promoter, -0.3..0.3 = passive, < -0.3 = detractor
    const result = await c.env.DB.prepare(`
      WITH RECURSIVE date_range(date) AS (
        SELECT date(datetime('now', ?))
        UNION ALL
        SELECT date(date, '+7 days')
        FROM date_range
        WHERE date < date('now')
      ),
      weekly_nps AS (
        SELECT
          date(recorded_at, 'weekday 0', '-6 days') AS week_start,
          COUNT(*) AS total,
          SUM(CASE WHEN sentiment_score > 0.3 THEN 1 ELSE 0 END) AS promoters,
          SUM(CASE WHEN sentiment_score < -0.3 THEN 1 ELSE 0 END) AS detractors
        FROM conversations
        WHERE recorded_at >= datetime('now', ?)
        GROUP BY week_start
      )
      SELECT
        d.date AS week,
        COALESCE(wn.total, 0) AS total_responses,
        COALESCE(wn.promoters, 0) AS promoters,
        COALESCE(wn.detractors, 0) AS detractors,
        CASE
          WHEN COALESCE(wn.total, 0) > 0 THEN
            CAST(ROUND(
              (CAST(wn.promoters AS REAL) / wn.total - CAST(wn.detractors AS REAL) / wn.total) * 100
            ) AS INTEGER)
          ELSE 0
        END AS nps_score
      FROM date_range d
      LEFT JOIN weekly_nps wn ON wn.week_start = d.date
      ORDER BY d.date
    `)
      .bind(`-${days} days`, `-${days} days`)
      .all();

    return c.json({ data: result.results });
  } catch (err) {
    console.error("GET /api/reports/nps error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.get("/api/reports/feature-volume", async (c) => {
  try {
    const days = parseInt(c.req.query("days") || "90", 10);

    const result = await c.env.DB.prepare(`
      WITH RECURSIVE date_range(date) AS (
        SELECT date(datetime('now', ?))
        UNION ALL
        SELECT date(date, '+7 days')
        FROM date_range
        WHERE date < date('now')
      ),
      weekly_features AS (
        SELECT
          date(created_at, 'weekday 0', '-6 days') AS week_start,
          COUNT(*) AS request_count,
          SUM(CASE WHEN priority IN ('P0', 'P1') THEN 1 ELSE 0 END) AS high_priority_count
        FROM feedback_items
        WHERE created_at >= datetime('now', ?)
        GROUP BY week_start
      )
      SELECT
        d.date AS week,
        COALESCE(wf.request_count, 0) AS request_count,
        COALESCE(wf.high_priority_count, 0) AS high_priority_count
      FROM date_range d
      LEFT JOIN weekly_features wf ON wf.week_start = d.date
      ORDER BY d.date
    `)
      .bind(`-${days} days`, `-${days} days`)
      .all();

    return c.json({ data: result.results });
  } catch (err) {
    console.error("GET /api/reports/feature-volume error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.get("/api/reports/conversation-frequency", async (c) => {
  try {
    const days = parseInt(c.req.query("days") || "90", 10);

    const result = await c.env.DB.prepare(`
      SELECT
        co.id AS company_id,
        co.name AS company_name,
        co.health_score,
        COUNT(cv.id) AS conversation_count,
        MAX(cv.recorded_at) AS last_conversation_at,
        CAST(ROUND(AVG(cv.sentiment_score), 2) AS REAL) AS avg_sentiment
      FROM companies co
      LEFT JOIN conversations cv ON cv.company_id = co.id
        AND cv.recorded_at >= datetime('now', ?)
      WHERE co.status = 'active'
      GROUP BY co.id, co.name, co.health_score
      ORDER BY conversation_count DESC
    `)
      .bind(`-${days} days`)
      .all();

    return c.json({ data: result.results });
  } catch (err) {
    console.error("GET /api/reports/conversation-frequency error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// SETTINGS — WORKSPACE
// ===========================================================================

rest.get("/api/workspace", async (c) => {
  try {
    const settings = await c.env.DB.prepare(
      "SELECT * FROM workspace_settings LIMIT 1",
    ).first();

    return c.json(settings || {});
  } catch (err) {
    console.error("GET /api/workspace error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.patch("/api/workspace", async (c) => {
  try {
    const body = await c.req.json();
    const allowed = ["name", "logo_url", "timezone", "date_format", "default_language"];
    const setClauses: string[] = [];
    const params: unknown[] = [];

    for (const field of allowed) {
      if (body[field] !== undefined) {
        params.push(body[field]);
        setClauses.push(`${field} = ?`);
      }
    }

    if (setClauses.length === 0) {
      return c.json({ error: "No valid fields to update" }, 400);
    }

    setClauses.push("updated_at = datetime('now')");
    const result = await c.env.DB.prepare(
      `UPDATE workspace_settings SET ${setClauses.join(", ")} RETURNING *`,
    )
      .bind(...params)
      .first();

    return c.json(result);
  } catch (err) {
    console.error("PATCH /api/workspace error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// SETTINGS — TEAM
// ===========================================================================

rest.get("/api/team", async (c) => {
  try {
    const result = await c.env.DB.prepare(
      "SELECT * FROM team_members ORDER BY joined_at DESC",
    ).all();

    return c.json({ data: result.results });
  } catch (err) {
    console.error("GET /api/team error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// SETTINGS — INTEGRATIONS
// ===========================================================================

rest.get("/api/integrations", async (c) => {
  try {
    const result = await c.env.DB.prepare(
      "SELECT * FROM integrations ORDER BY name",
    ).all();

    return c.json({ data: result.results });
  } catch (err) {
    console.error("GET /api/integrations error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.patch("/api/integrations/:name", async (c) => {
  try {
    const { name } = c.req.param();
    const body = await c.req.json();

    const setClauses: string[] = [];
    const params: unknown[] = [];

    if (body.enabled !== undefined) {
      params.push(body.enabled ? 1 : 0);
      setClauses.push("enabled = ?");
    }
    if (body.config !== undefined) {
      params.push(typeof body.config === "string" ? body.config : JSON.stringify(body.config));
      setClauses.push("config = ?");
    }
    if (body.last_synced_at !== undefined) {
      params.push(body.last_synced_at);
      setClauses.push("last_synced_at = ?");
    }

    if (setClauses.length === 0) {
      return c.json({ error: "No valid fields to update" }, 400);
    }

    setClauses.push("updated_at = datetime('now')");
    params.push(name);
    const result = await c.env.DB.prepare(
      `UPDATE integrations SET ${setClauses.join(", ")} WHERE name = ? RETURNING *`,
    )
      .bind(...params)
      .first();

    if (!result) {
      return c.json({ error: "Integration not found" }, 404);
    }

    return c.json(result);
  } catch (err) {
    console.error("PATCH /api/integrations/:name error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// SETTINGS — API KEYS
// ===========================================================================

rest.get("/api/api-keys", async (c) => {
  try {
    const result = await c.env.DB.prepare(
      `SELECT id, name, key_prefix, created_by, last_used_at, expires_at, created_at
       FROM api_keys
       ORDER BY created_at DESC`,
    ).all();

    return c.json({ data: result.results });
  } catch (err) {
    console.error("GET /api/api-keys error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.delete("/api/api-keys/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const result = await c.env.DB.prepare(
      "DELETE FROM api_keys WHERE id = ? RETURNING id",
    )
      .bind(id)
      .first();

    if (!result) {
      return c.json({ error: "API key not found" }, 404);
    }

    return c.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/api-keys/:id error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// SETTINGS — NOTIFICATION PREFERENCES
// ===========================================================================

rest.get("/api/notifications/preferences", async (c) => {
  try {
    const email = c.req.query("user_email");

    if (email) {
      const result = await c.env.DB.prepare(
        "SELECT * FROM notification_preferences WHERE user_email = ?",
      )
        .bind(email)
        .first();

      if (!result) {
        return c.json({
          user_email: email,
          email_enabled: true,
          slack_enabled: false,
          digest_frequency: "weekly",
          notify_new_conversation: true,
          notify_feedback: true,
          notify_health_change: true,
          notify_ai_insight: false,
        });
      }

      return c.json(result);
    }

    // Return all preferences
    const result = await c.env.DB.prepare(
      "SELECT * FROM notification_preferences ORDER BY user_email",
    ).all();

    return c.json({ data: result.results });
  } catch (err) {
    console.error("GET /api/notifications/preferences error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

rest.patch("/api/notifications/preferences", async (c) => {
  try {
    const body = await c.req.json();
    const email = body.user_email;

    if (!email) {
      return c.json({ error: "user_email is required" }, 400);
    }

    const result = await c.env.DB.prepare(
      `INSERT INTO notification_preferences (
        id, user_email, email_enabled, slack_enabled, digest_frequency,
        notify_new_conversation, notify_feedback, notify_health_change, notify_ai_insight,
        created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      ON CONFLICT (user_email) DO UPDATE SET
        email_enabled = excluded.email_enabled,
        slack_enabled = excluded.slack_enabled,
        digest_frequency = excluded.digest_frequency,
        notify_new_conversation = excluded.notify_new_conversation,
        notify_feedback = excluded.notify_feedback,
        notify_health_change = excluded.notify_health_change,
        notify_ai_insight = excluded.notify_ai_insight,
        updated_at = datetime('now')
      RETURNING *`,
    )
      .bind(
        crypto.randomUUID(),
        email,
        body.email_enabled !== undefined ? (body.email_enabled ? 1 : 0) : 1,
        body.slack_enabled !== undefined ? (body.slack_enabled ? 1 : 0) : 0,
        body.digest_frequency || "weekly",
        body.notify_new_conversation !== undefined ? (body.notify_new_conversation ? 1 : 0) : 1,
        body.notify_feedback !== undefined ? (body.notify_feedback ? 1 : 0) : 1,
        body.notify_health_change !== undefined ? (body.notify_health_change ? 1 : 0) : 1,
        body.notify_ai_insight !== undefined ? (body.notify_ai_insight ? 1 : 0) : 0,
      )
      .first();

    return c.json(result);
  } catch (err) {
    console.error("PATCH /api/notifications/preferences error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ===========================================================================
// SETTINGS — AUDIT LOG
// ===========================================================================

rest.get("/api/audit-log", async (c) => {
  try {
    const { page, limit, offset } = paginationParams(c);
    const action = c.req.query("action");
    const actorEmail = c.req.query("actor_email");

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (action) {
      params.push(action);
      conditions.push(`al.action = ?`);
    }
    if (actorEmail) {
      params.push(actorEmail);
      conditions.push(`al.actor_email = ?`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await c.env.DB.prepare(
      `SELECT COUNT(*) AS count FROM audit_log al ${where}`,
    )
      .bind(...params)
      .first<{ count: number }>();
    const total = countResult?.count ?? 0;

    const dataResult = await c.env.DB.prepare(
      `SELECT al.*
       FROM audit_log al
       ${where}
       ORDER BY al.created_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, offset)
      .all();

    return c.json({ data: dataResult.results, total, page, limit });
  } catch (err) {
    console.error("GET /api/audit-log error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export { rest };
