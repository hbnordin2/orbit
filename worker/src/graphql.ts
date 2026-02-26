import { createSchema, createYoga } from "graphql-yoga";

// ---------------------------------------------------------------------------
// Helper: convert snake_case rows to camelCase
// ---------------------------------------------------------------------------
function camelize(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    const camelKey = key.replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase());
    out[camelKey] = value;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Type Definitions
// ---------------------------------------------------------------------------
const typeDefs = /* GraphQL */ `
  scalar JSON

  type Company {
    id: ID!
    name: String!
    domain: String!
    logoUrl: String
    industry: String!
    planTier: String!
    healthScore: Int!
    mrr: Float!
    country: String!
    city: String!
    latitude: Float!
    longitude: Float!
    employeeCount: Int!
    foundedYear: Int!
    status: String!
    createdAt: String!
    updatedAt: String!
    contactCount: Int!
    contacts(limit: Int): [Contact!]!
    conversations(limit: Int): [Conversation!]!
    feedbackItems(limit: Int): [FeedbackItem!]!
    notes(limit: Int): [Note!]!
  }

  type Contact {
    id: ID!
    name: String!
    email: String!
    role: String!
    title: String!
    companyId: ID!
    companyName: String
    avatarUrl: String
    phone: String
    linkedinUrl: String
    isPrimary: Boolean!
    lastContactedAt: String
    createdAt: String!
  }

  type Conversation {
    id: ID!
    title: String!
    companyId: ID!
    companyName: String
    source: String!
    videoUrl: String
    durationSeconds: Int!
    transcriptText: String!
    aiSummary: String
    sentimentScore: Float!
    participantIds: JSON
    recordedAt: String!
    createdAt: String!
    quotes: [ConversationQuote!]!
  }

  type ConversationQuote {
    id: ID!
    conversationId: ID!
    companyId: ID!
    companyName: String
    conversationTitle: String
    quoteText: String!
    speakerName: String!
    timestampSeconds: Int!
    sentiment: String!
    topicTags: JSON
    isStarred: Boolean!
    createdAt: String!
  }

  type FeedbackItem {
    id: ID!
    title: String!
    description: String!
    status: String!
    priority: String!
    category: String!
    companyId: ID!
    companyName: String
    contactId: ID
    voteCount: Int!
    themeTags: JSON
    createdAt: String!
    updatedAt: String!
  }

  type FeatureRequest {
    id: ID!
    name: String!
    description: String!
    status: String!
    priority: String!
    impactScore: Float!
    effortScore: Float!
    mentionCount: Int!
    firstRequestedAt: String!
    targetQuarter: String
    createdAt: String!
    updatedAt: String!
    voteCount: Int!
    voters: [CompanySummary!]!
  }

  type CompanySummary {
    id: ID!
    name: String!
    logoUrl: String
    planTier: String!
  }

  type Note {
    id: ID!
    title: String!
    contentHtml: String!
    contentMarkdown: String!
    companyId: ID
    companyName: String
    contactId: ID
    authorName: String!
    tags: JSON
    isPinned: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  type MediaFile {
    id: ID!
    filename: String!
    originalName: String!
    mimeType: String!
    sizeBytes: Int!
    url: String!
    thumbnailUrl: String
    companyId: ID
    companyName: String
    conversationId: ID
    tags: JSON
    uploadedBy: String!
    createdAt: String!
  }

  type ActivityFeedItem {
    id: ID!
    eventType: String!
    entityType: String!
    entityId: ID!
    companyId: ID
    companyName: String
    actorName: String!
    metadata: JSON
    createdAt: String!
  }

  type WorkspaceSettings {
    id: ID
    name: String!
    logoUrl: String
    timezone: String!
    dateFormat: String!
    defaultLanguage: String!
    createdAt: String
    updatedAt: String
  }

  type TeamMember {
    id: ID!
    name: String!
    email: String!
    role: String!
    avatarUrl: String
    invitedAt: String!
    joinedAt: String
    lastActiveAt: String
  }

  type DashboardSummary {
    totalCompanies: Int!
    activeCompanies: Int!
    totalContacts: Int!
    activeConversations: Int!
    avgHealthScore: Float!
    openFeatureRequests: Int!
    npsScore: Int!
    totalFeedback: Int!
    newFeedbackThisWeek: Int!
    atRiskCompanies: Int!
  }

  type GlobalSearchResult {
    companies: [Company!]!
    contacts: [Contact!]!
    conversations: [Conversation!]!
    notes: [Note!]!
    feedbackItems: [FeedbackItem!]!
  }

  type PaginatedCompanies {
    data: [Company!]!
    total: Int!
  }

  type PaginatedContacts {
    data: [Contact!]!
    total: Int!
  }

  type PaginatedConversations {
    data: [Conversation!]!
    total: Int!
  }

  type PaginatedFeedback {
    data: [FeedbackItem!]!
    total: Int!
  }

  type PaginatedNotes {
    data: [Note!]!
    total: Int!
  }

  type PaginatedActivity {
    data: [ActivityFeedItem!]!
    total: Int!
  }

  type Query {
    companies(search: String, industry: String, planTier: String, status: String, limit: Int, offset: Int): PaginatedCompanies!
    company(id: ID!): Company
    contacts(companyId: ID, search: String, limit: Int, offset: Int): PaginatedContacts!
    conversations(companyId: ID, source: String, limit: Int, offset: Int): PaginatedConversations!
    conversation(id: ID!): Conversation
    feedbackItems(status: String, priority: String, companyId: ID, limit: Int, offset: Int): PaginatedFeedback!
    featureRequests(status: String, limit: Int): [FeatureRequest!]!
    featureRequest(id: ID!): FeatureRequest
    notes(companyId: ID, search: String, isPinned: Boolean, limit: Int, offset: Int): PaginatedNotes!
    note(id: ID!): Note
    mediaFiles(mimeType: String, companyId: ID, limit: Int): [MediaFile!]!
    activityFeed(eventType: String, companyId: ID, limit: Int, offset: Int): PaginatedActivity!
    workspace: WorkspaceSettings!
    teamMembers: [TeamMember!]!
    dashboardSummary: DashboardSummary!
    globalSearch(query: String!): GlobalSearchResult!
  }

  type Mutation {
    updateFeedbackStatus(id: ID!, status: String!): FeedbackItem
    starQuote(id: ID!, starred: Boolean!): ConversationQuote
    createNote(title: String!, contentHtml: String, contentMarkdown: String, companyId: ID, authorName: String, tags: [String!], isPinned: Boolean): Note
    updateNote(id: ID!, title: String, contentHtml: String, contentMarkdown: String, tags: [String!], isPinned: Boolean): Note
    deleteNote(id: ID!): Boolean
    updateCompanyHealth(id: ID!, healthScore: Int!): Company
  }
`;

// ---------------------------------------------------------------------------
// Context type
// ---------------------------------------------------------------------------
interface GraphQLContext {
  db: D1Database;
}

// ---------------------------------------------------------------------------
// Resolvers
// ---------------------------------------------------------------------------
const resolvers = {
  JSON: {
    __serialize: (value: unknown) => {
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      }
      return value;
    },
    __parseValue: (value: unknown) => value,
  },

  Query: {
    // ----- Companies -----
    companies: async (
      _: unknown,
      args: { search?: string; industry?: string; planTier?: string; status?: string; limit?: number; offset?: number },
      ctx: GraphQLContext,
    ) => {
      const limit = Math.min(100, args.limit ?? 20);
      const offset = args.offset ?? 0;
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (args.search) {
        params.push(`%${args.search}%`, `%${args.search}%`);
        conditions.push(`(c.name LIKE ? OR c.domain LIKE ?)`);
      }
      if (args.industry) { params.push(args.industry); conditions.push(`c.industry = ?`); }
      if (args.planTier) { params.push(args.planTier); conditions.push(`c.plan_tier = ?`); }
      if (args.status) { params.push(args.status); conditions.push(`c.status = ?`); }

      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const countResult = await ctx.db.prepare(`SELECT COUNT(*) AS count FROM companies c ${where}`)
        .bind(...params).first<{ count: number }>();
      const total = countResult?.count ?? 0;

      const result = await ctx.db.prepare(
        `SELECT c.*,
          (SELECT COUNT(*) FROM contacts ct WHERE ct.company_id = c.id) AS contact_count
         FROM companies c ${where}
         ORDER BY c.name ASC
         LIMIT ? OFFSET ?`,
      ).bind(...params, limit, offset).all();

      return {
        data: result.results.map((r) => camelize(r as Record<string, unknown>)),
        total,
      };
    },

    company: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare(
        `SELECT c.*,
          (SELECT COUNT(*) FROM contacts ct WHERE ct.company_id = c.id) AS contact_count
         FROM companies c WHERE c.id = ?`,
      ).bind(args.id).first();
      return result ? camelize(result as Record<string, unknown>) : null;
    },

    // ----- Contacts -----
    contacts: async (
      _: unknown,
      args: { companyId?: string; search?: string; limit?: number; offset?: number },
      ctx: GraphQLContext,
    ) => {
      const limit = Math.min(100, args.limit ?? 20);
      const offset = args.offset ?? 0;
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (args.companyId) { params.push(args.companyId); conditions.push(`ct.company_id = ?`); }
      if (args.search) {
        params.push(`%${args.search}%`, `%${args.search}%`);
        conditions.push(`(ct.name LIKE ? OR ct.email LIKE ?)`);
      }

      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const countResult = await ctx.db.prepare(`SELECT COUNT(*) AS count FROM contacts ct ${where}`)
        .bind(...params).first<{ count: number }>();
      const total = countResult?.count ?? 0;

      const result = await ctx.db.prepare(
        `SELECT ct.*, co.name AS company_name
         FROM contacts ct
         LEFT JOIN companies co ON co.id = ct.company_id
         ${where}
         ORDER BY ct.name ASC
         LIMIT ? OFFSET ?`,
      ).bind(...params, limit, offset).all();

      return {
        data: result.results.map((r) => camelize(r as Record<string, unknown>)),
        total,
      };
    },

    // ----- Conversations -----
    conversations: async (
      _: unknown,
      args: { companyId?: string; source?: string; limit?: number; offset?: number },
      ctx: GraphQLContext,
    ) => {
      const limit = Math.min(100, args.limit ?? 20);
      const offset = args.offset ?? 0;
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (args.companyId) { params.push(args.companyId); conditions.push(`cv.company_id = ?`); }
      if (args.source) { params.push(args.source); conditions.push(`cv.source = ?`); }

      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const countResult = await ctx.db.prepare(`SELECT COUNT(*) AS count FROM conversations cv ${where}`)
        .bind(...params).first<{ count: number }>();
      const total = countResult?.count ?? 0;

      const result = await ctx.db.prepare(
        `SELECT cv.*, co.name AS company_name
         FROM conversations cv
         LEFT JOIN companies co ON co.id = cv.company_id
         ${where}
         ORDER BY cv.recorded_at DESC
         LIMIT ? OFFSET ?`,
      ).bind(...params, limit, offset).all();

      return {
        data: result.results.map((r) => camelize(r as Record<string, unknown>)),
        total,
      };
    },

    conversation: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare(
        `SELECT cv.*, co.name AS company_name
         FROM conversations cv
         LEFT JOIN companies co ON co.id = cv.company_id
         WHERE cv.id = ?`,
      ).bind(args.id).first();
      return result ? camelize(result as Record<string, unknown>) : null;
    },

    // ----- Feedback -----
    feedbackItems: async (
      _: unknown,
      args: { status?: string; priority?: string; companyId?: string; limit?: number; offset?: number },
      ctx: GraphQLContext,
    ) => {
      const limit = Math.min(100, args.limit ?? 20);
      const offset = args.offset ?? 0;
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (args.status) { params.push(args.status); conditions.push(`f.status = ?`); }
      if (args.priority) { params.push(args.priority); conditions.push(`f.priority = ?`); }
      if (args.companyId) { params.push(args.companyId); conditions.push(`f.company_id = ?`); }

      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const countResult = await ctx.db.prepare(`SELECT COUNT(*) AS count FROM feedback_items f ${where}`)
        .bind(...params).first<{ count: number }>();
      const total = countResult?.count ?? 0;

      const result = await ctx.db.prepare(
        `SELECT f.*, co.name AS company_name
         FROM feedback_items f
         LEFT JOIN companies co ON co.id = f.company_id
         ${where}
         ORDER BY f.created_at DESC
         LIMIT ? OFFSET ?`,
      ).bind(...params, limit, offset).all();

      return {
        data: result.results.map((r) => camelize(r as Record<string, unknown>)),
        total,
      };
    },

    // ----- Feature Requests -----
    featureRequests: async (
      _: unknown,
      args: { status?: string; limit?: number },
      ctx: GraphQLContext,
    ) => {
      const limit = Math.min(100, args.limit ?? 40);
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (args.status) { params.push(args.status); conditions.push(`fr.status = ?`); }

      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const result = await ctx.db.prepare(
        `SELECT fr.*,
          CAST((SELECT COUNT(*) FROM feature_request_votes v WHERE v.feature_request_id = fr.id) AS INTEGER) AS vote_count
         FROM feature_requests fr
         ${where}
         ORDER BY fr.mention_count DESC
         LIMIT ?`,
      ).bind(...params, limit).all();

      return result.results.map((r) => camelize(r as Record<string, unknown>));
    },

    featureRequest: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare(
        `SELECT fr.*,
          CAST((SELECT COUNT(*) FROM feature_request_votes v WHERE v.feature_request_id = fr.id) AS INTEGER) AS vote_count
         FROM feature_requests fr WHERE fr.id = ?`,
      ).bind(args.id).first();
      return result ? camelize(result as Record<string, unknown>) : null;
    },

    // ----- Notes -----
    notes: async (
      _: unknown,
      args: { companyId?: string; search?: string; isPinned?: boolean; limit?: number; offset?: number },
      ctx: GraphQLContext,
    ) => {
      const limit = Math.min(100, args.limit ?? 20);
      const offset = args.offset ?? 0;
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (args.companyId) { params.push(args.companyId); conditions.push(`n.company_id = ?`); }
      if (args.search) {
        params.push(`%${args.search}%`, `%${args.search}%`);
        conditions.push(`(n.title LIKE ? OR n.content_markdown LIKE ?)`);
      }
      if (args.isPinned !== undefined) {
        params.push(args.isPinned ? 1 : 0);
        conditions.push(`n.is_pinned = ?`);
      }

      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const countResult = await ctx.db.prepare(`SELECT COUNT(*) AS count FROM notes n ${where}`)
        .bind(...params).first<{ count: number }>();
      const total = countResult?.count ?? 0;

      const result = await ctx.db.prepare(
        `SELECT n.*, co.name AS company_name
         FROM notes n
         LEFT JOIN companies co ON co.id = n.company_id
         ${where}
         ORDER BY n.is_pinned DESC, n.updated_at DESC
         LIMIT ? OFFSET ?`,
      ).bind(...params, limit, offset).all();

      return {
        data: result.results.map((r) => camelize(r as Record<string, unknown>)),
        total,
      };
    },

    note: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare(
        `SELECT n.*, co.name AS company_name
         FROM notes n LEFT JOIN companies co ON co.id = n.company_id
         WHERE n.id = ?`,
      ).bind(args.id).first();
      return result ? camelize(result as Record<string, unknown>) : null;
    },

    // ----- Media -----
    mediaFiles: async (
      _: unknown,
      args: { mimeType?: string; companyId?: string; limit?: number },
      ctx: GraphQLContext,
    ) => {
      const limit = Math.min(100, args.limit ?? 20);
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (args.mimeType) {
        params.push(`${args.mimeType}%`);
        conditions.push(`m.mime_type LIKE ?`);
      }
      if (args.companyId) { params.push(args.companyId); conditions.push(`m.company_id = ?`); }

      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const result = await ctx.db.prepare(
        `SELECT m.*, co.name AS company_name
         FROM media_files m
         LEFT JOIN companies co ON co.id = m.company_id
         ${where}
         ORDER BY m.created_at DESC
         LIMIT ?`,
      ).bind(...params, limit).all();

      return result.results.map((r) => camelize(r as Record<string, unknown>));
    },

    // ----- Activity Feed -----
    activityFeed: async (
      _: unknown,
      args: { eventType?: string; companyId?: string; limit?: number; offset?: number },
      ctx: GraphQLContext,
    ) => {
      const limit = Math.min(100, args.limit ?? 50);
      const offset = args.offset ?? 0;
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (args.eventType) { params.push(args.eventType); conditions.push(`af.event_type = ?`); }
      if (args.companyId) { params.push(args.companyId); conditions.push(`af.company_id = ?`); }

      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const countResult = await ctx.db.prepare(`SELECT COUNT(*) AS count FROM activity_feed af ${where}`)
        .bind(...params).first<{ count: number }>();
      const total = countResult?.count ?? 0;

      const result = await ctx.db.prepare(
        `SELECT af.*, co.name AS company_name
         FROM activity_feed af
         LEFT JOIN companies co ON co.id = af.company_id
         ${where}
         ORDER BY af.created_at DESC
         LIMIT ? OFFSET ?`,
      ).bind(...params, limit, offset).all();

      return {
        data: result.results.map((r) => camelize(r as Record<string, unknown>)),
        total,
      };
    },

    // ----- Workspace -----
    workspace: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare("SELECT * FROM workspace_settings LIMIT 1").first();
      return result
        ? camelize(result as Record<string, unknown>)
        : { name: "Orbit Workspace", timezone: "UTC", dateFormat: "MMM d, yyyy", defaultLanguage: "en" };
    },

    // ----- Team Members -----
    teamMembers: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare("SELECT * FROM team_members ORDER BY joined_at DESC").all();
      return result.results.map((r) => camelize(r as Record<string, unknown>));
    },

    // ----- Dashboard Summary -----
    dashboardSummary: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      try {
        const stats = await ctx.db.prepare(`
          SELECT
            (SELECT COUNT(*) FROM companies) AS total_companies,
            (SELECT COUNT(*) FROM companies WHERE status = 'active') AS active_companies,
            (SELECT COUNT(*) FROM contacts) AS total_contacts,
            (SELECT COUNT(*) FROM conversations WHERE recorded_at >= datetime('now', '-30 days')) AS active_conversations,
            (SELECT CAST(ROUND(AVG(health_score)) AS INTEGER) FROM companies WHERE status = 'active') AS avg_health_score,
            (SELECT COUNT(*) FROM feature_requests WHERE status NOT IN ('shipped', 'declined')) AS open_feature_requests,
            (SELECT COUNT(*) FROM feedback_items) AS total_feedback,
            (SELECT COUNT(*) FROM feedback_items WHERE created_at >= datetime('now', '-7 days')) AS new_feedback_this_week,
            (SELECT COUNT(*) FROM companies WHERE status = 'active' AND health_score < 50) AS at_risk_companies
        `).first();

        // Derive NPS from recent conversation sentiment
        const npsResult = await ctx.db.prepare(`
          SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN sentiment_score > 0.3 THEN 1 ELSE 0 END) AS promoters,
            SUM(CASE WHEN sentiment_score < -0.3 THEN 1 ELSE 0 END) AS detractors
          FROM conversations
          WHERE recorded_at >= datetime('now', '-90 days')
        `).first<{ total: number; promoters: number; detractors: number }>();

        const npsScore = npsResult && npsResult.total > 0
          ? Math.round(((npsResult.promoters / npsResult.total) - (npsResult.detractors / npsResult.total)) * 100)
          : 0;

        const s = stats as Record<string, unknown>;
        return {
          totalCompanies: s.total_companies ?? 0,
          activeCompanies: s.active_companies ?? 0,
          totalContacts: s.total_contacts ?? 0,
          activeConversations: s.active_conversations ?? 0,
          avgHealthScore: s.avg_health_score ?? 0,
          openFeatureRequests: s.open_feature_requests ?? 0,
          npsScore,
          totalFeedback: s.total_feedback ?? 0,
          newFeedbackThisWeek: s.new_feedback_this_week ?? 0,
          atRiskCompanies: s.at_risk_companies ?? 0,
        };
      } catch (err) {
        console.error("dashboardSummary error:", err);
        throw err;
      }
    },

    // ----- Global Search -----
    globalSearch: async (_: unknown, args: { query: string }, ctx: GraphQLContext) => {
      const term = `%${args.query}%`;
      const searchLimit = 10;

      const [companies, contacts, conversations, notes, feedbackItems] = await Promise.all([
        ctx.db.prepare(
          `SELECT c.*, (SELECT COUNT(*) FROM contacts ct WHERE ct.company_id = c.id) AS contact_count
           FROM companies c WHERE c.name LIKE ? OR c.domain LIKE ? LIMIT ?`,
        ).bind(term, term, searchLimit).all(),

        ctx.db.prepare(
          `SELECT ct.*, co.name AS company_name
           FROM contacts ct LEFT JOIN companies co ON co.id = ct.company_id
           WHERE ct.name LIKE ? OR ct.email LIKE ? LIMIT ?`,
        ).bind(term, term, searchLimit).all(),

        ctx.db.prepare(
          `SELECT cv.*, co.name AS company_name
           FROM conversations cv LEFT JOIN companies co ON co.id = cv.company_id
           WHERE cv.title LIKE ? OR cv.transcript_text LIKE ? LIMIT ?`,
        ).bind(term, term, searchLimit).all(),

        ctx.db.prepare(
          `SELECT n.*, co.name AS company_name
           FROM notes n LEFT JOIN companies co ON co.id = n.company_id
           WHERE n.title LIKE ? OR n.content_markdown LIKE ? LIMIT ?`,
        ).bind(term, term, searchLimit).all(),

        ctx.db.prepare(
          `SELECT f.*, co.name AS company_name
           FROM feedback_items f LEFT JOIN companies co ON co.id = f.company_id
           WHERE f.title LIKE ? OR f.description LIKE ? LIMIT ?`,
        ).bind(term, term, searchLimit).all(),
      ]);

      return {
        companies: companies.results.map((r) => camelize(r as Record<string, unknown>)),
        contacts: contacts.results.map((r) => camelize(r as Record<string, unknown>)),
        conversations: conversations.results.map((r) => camelize(r as Record<string, unknown>)),
        notes: notes.results.map((r) => camelize(r as Record<string, unknown>)),
        feedbackItems: feedbackItems.results.map((r) => camelize(r as Record<string, unknown>)),
      };
    },
  },

  Mutation: {
    updateFeedbackStatus: async (_: unknown, args: { id: string; status: string }, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare(
        "UPDATE feedback_items SET status = ?, updated_at = datetime('now') WHERE id = ? RETURNING *",
      ).bind(args.status, args.id).first();
      return result ? camelize(result as Record<string, unknown>) : null;
    },

    starQuote: async (_: unknown, args: { id: string; starred: boolean }, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare(
        "UPDATE conversation_quotes SET is_starred = ? WHERE id = ? RETURNING *",
      ).bind(args.starred ? 1 : 0, args.id).first();
      return result ? camelize(result as Record<string, unknown>) : null;
    },

    createNote: async (
      _: unknown,
      args: { title: string; contentHtml?: string; contentMarkdown?: string; companyId?: string; authorName?: string; tags?: string[]; isPinned?: boolean },
      ctx: GraphQLContext,
    ) => {
      const id = crypto.randomUUID();
      const result = await ctx.db.prepare(
        `INSERT INTO notes (id, title, content_html, content_markdown, company_id, contact_id, author_name, tags, is_pinned, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, datetime('now'), datetime('now'))
         RETURNING *`,
      ).bind(
        id,
        args.title,
        args.contentHtml || "",
        args.contentMarkdown || "",
        args.companyId || null,
        args.authorName || "Unknown",
        JSON.stringify(args.tags || []),
        args.isPinned ? 1 : 0,
      ).first();
      return result ? camelize(result as Record<string, unknown>) : null;
    },

    updateNote: async (
      _: unknown,
      args: { id: string; title?: string; contentHtml?: string; contentMarkdown?: string; tags?: string[]; isPinned?: boolean },
      ctx: GraphQLContext,
    ) => {
      const setClauses: string[] = [];
      const params: unknown[] = [];

      if (args.title !== undefined) { params.push(args.title); setClauses.push("title = ?"); }
      if (args.contentHtml !== undefined) { params.push(args.contentHtml); setClauses.push("content_html = ?"); }
      if (args.contentMarkdown !== undefined) { params.push(args.contentMarkdown); setClauses.push("content_markdown = ?"); }
      if (args.tags !== undefined) { params.push(JSON.stringify(args.tags)); setClauses.push("tags = ?"); }
      if (args.isPinned !== undefined) { params.push(args.isPinned ? 1 : 0); setClauses.push("is_pinned = ?"); }

      if (setClauses.length === 0) {
        const current = await ctx.db.prepare("SELECT * FROM notes WHERE id = ?").bind(args.id).first();
        return current ? camelize(current as Record<string, unknown>) : null;
      }

      setClauses.push("updated_at = datetime('now')");
      params.push(args.id);
      const result = await ctx.db.prepare(
        `UPDATE notes SET ${setClauses.join(", ")} WHERE id = ? RETURNING *`,
      ).bind(...params).first();
      return result ? camelize(result as Record<string, unknown>) : null;
    },

    deleteNote: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare("DELETE FROM notes WHERE id = ? RETURNING id")
        .bind(args.id).first();
      return !!result;
    },

    updateCompanyHealth: async (_: unknown, args: { id: string; healthScore: number }, ctx: GraphQLContext) => {
      const score = Math.max(0, Math.min(100, args.healthScore));
      const result = await ctx.db.prepare(
        "UPDATE companies SET health_score = ?, updated_at = datetime('now') WHERE id = ? RETURNING *",
      ).bind(score, args.id).first();

      if (result) {
        const r = result as Record<string, unknown>;
        // Add contact_count
        const countResult = await ctx.db.prepare(
          "SELECT COUNT(*) AS count FROM contacts WHERE company_id = ?",
        ).bind(args.id).first<{ count: number }>();
        (r as Record<string, unknown>).contact_count = countResult?.count ?? 0;
      }

      return result ? camelize(result as Record<string, unknown>) : null;
    },
  },

  // ----- Nested resolvers -----

  Company: {
    contacts: async (parent: { id: string }, args: { limit?: number }, ctx: GraphQLContext) => {
      const limit = args.limit ?? 10;
      const result = await ctx.db.prepare(
        "SELECT * FROM contacts WHERE company_id = ? ORDER BY is_primary DESC, name ASC LIMIT ?",
      ).bind(parent.id, limit).all();
      return result.results.map((r) => camelize(r as Record<string, unknown>));
    },
    conversations: async (parent: { id: string }, args: { limit?: number }, ctx: GraphQLContext) => {
      const limit = args.limit ?? 10;
      const result = await ctx.db.prepare(
        "SELECT * FROM conversations WHERE company_id = ? ORDER BY recorded_at DESC LIMIT ?",
      ).bind(parent.id, limit).all();
      return result.results.map((r) => camelize(r as Record<string, unknown>));
    },
    feedbackItems: async (parent: { id: string }, args: { limit?: number }, ctx: GraphQLContext) => {
      const limit = args.limit ?? 10;
      const result = await ctx.db.prepare(
        "SELECT * FROM feedback_items WHERE company_id = ? ORDER BY created_at DESC LIMIT ?",
      ).bind(parent.id, limit).all();
      return result.results.map((r) => camelize(r as Record<string, unknown>));
    },
    notes: async (parent: { id: string }, args: { limit?: number }, ctx: GraphQLContext) => {
      const limit = args.limit ?? 10;
      const result = await ctx.db.prepare(
        "SELECT * FROM notes WHERE company_id = ? ORDER BY is_pinned DESC, updated_at DESC LIMIT ?",
      ).bind(parent.id, limit).all();
      return result.results.map((r) => camelize(r as Record<string, unknown>));
    },
  },

  Conversation: {
    quotes: async (parent: { id: string }, _args: unknown, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare(
        `SELECT q.*, co.name AS company_name, cv.title AS conversation_title
         FROM conversation_quotes q
         LEFT JOIN companies co ON co.id = q.company_id
         LEFT JOIN conversations cv ON cv.id = q.conversation_id
         WHERE q.conversation_id = ?
         ORDER BY q.timestamp_seconds ASC`,
      ).bind(parent.id).all();
      return result.results.map((r) => camelize(r as Record<string, unknown>));
    },
  },

  FeatureRequest: {
    voters: async (parent: { id: string }, _args: unknown, ctx: GraphQLContext) => {
      const result = await ctx.db.prepare(
        `SELECT DISTINCT co.id, co.name, co.logo_url, co.plan_tier
         FROM feature_request_votes v
         JOIN companies co ON co.id = v.company_id
         WHERE v.feature_request_id = ?
         ORDER BY co.name`,
      ).bind(parent.id).all();
      return result.results.map((r) => camelize(r as Record<string, unknown>));
    },
  },
};

// ---------------------------------------------------------------------------
// Create Yoga instance
// ---------------------------------------------------------------------------
const schema = createSchema({
  typeDefs,
  resolvers,
});

export async function handleGraphQL(request: Request, db: D1Database): Promise<Response> {
  const yoga = createYoga<GraphQLContext>({
    schema,
    graphqlEndpoint: "/graphql",
  });

  return yoga.fetch(request, { db });
}
