// =============================================================================
// Orbit — Entity Types
// All types use camelCase to match GraphQL response conventions.
// =============================================================================

// ---------------------------------------------------------------------------
// Core entities
// ---------------------------------------------------------------------------

export interface Company {
  id: string
  name: string
  domain: string
  logoUrl: string | null
  industry: string
  planTier: 'free' | 'starter' | 'pro' | 'enterprise'
  healthScore: number // 0-100
  mrr: number
  country: string
  city: string
  latitude: number
  longitude: number
  employeeCount: number
  foundedYear: number
  status: 'active' | 'churned' | 'prospect'
  createdAt: string
  updatedAt: string
}

export interface Contact {
  id: string
  name: string
  email: string
  role: string
  title: string
  companyId: string
  company?: Company
  avatarUrl: string | null
  phone: string | null
  linkedinUrl: string | null
  isPrimary: boolean
  lastContactedAt: string | null
  createdAt: string
}

export interface Conversation {
  id: string
  title: string
  companyId: string
  company?: Company
  source: 'granola' | 'manual' | 'recording'
  videoUrl: string | null
  durationSeconds: number
  transcriptText: string
  aiSummary: string | null
  sentimentScore: number // -1 to 1
  participantIds: string[]
  participants?: Contact[]
  quotes?: ConversationQuote[]
  recordedAt: string
  createdAt: string
}

export interface ConversationQuote {
  id: string
  conversationId: string
  companyId: string
  quoteText: string
  speakerName: string
  timestampSeconds: number
  sentiment: 'positive' | 'neutral' | 'negative'
  topicTags: string[]
  isStarred: boolean
  createdAt: string
}

export interface FeedbackItem {
  id: string
  title: string
  description: string
  status: 'new' | 'under_review' | 'planned' | 'in_progress' | 'shipped'
  priority: 'P0' | 'P1' | 'P2' | 'P3'
  category: string
  companyId: string
  company?: Company
  contactId: string
  contact?: Contact
  voteCount: number
  themeTags: string[]
  createdAt: string
  updatedAt: string
}

export interface FeatureRequest {
  id: string
  name: string
  description: string
  status: 'proposed' | 'under_review' | 'planned' | 'in_progress' | 'shipped' | 'declined'
  priority: 'P0' | 'P1' | 'P2' | 'P3'
  impactScore: number
  effortScore: number
  mentionCount: number
  firstRequestedAt: string
  targetQuarter: string | null
  createdAt: string
  updatedAt: string
}

export interface Note {
  id: string
  title: string
  contentHtml: string
  contentMarkdown: string
  companyId: string | null
  company?: Company | null
  contactId: string | null
  contact?: Contact | null
  authorName: string
  tags: string[]
  isPinned: boolean
  createdAt: string
  updatedAt: string
}

export interface MediaFile {
  id: string
  filename: string
  originalName: string
  mimeType: string
  sizeBytes: number
  url: string
  thumbnailUrl: string | null
  companyId: string | null
  conversationId: string | null
  tags: string[]
  uploadedBy: string
  createdAt: string
}

// ---------------------------------------------------------------------------
// Activity & real-time
// ---------------------------------------------------------------------------

export type ActivityEventType =
  | 'conversation_added'
  | 'feedback_submitted'
  | 'health_changed'
  | 'note_created'
  | 'quote_starred'
  | 'deal_updated'

export interface ActivityFeedItem {
  id: string
  eventType: ActivityEventType
  entityType: string
  entityId: string
  companyId: string
  actorName: string
  metadata: Record<string, unknown>
  createdAt: string
}

// ---------------------------------------------------------------------------
// AI
// ---------------------------------------------------------------------------

export interface AiQuery {
  id: string
  queryText: string
  lastResponseSummary: string | null
  isSaved: boolean
  runCount: number
  lastRunAt: string | null
  createdBy: string
  createdAt: string
}

// ---------------------------------------------------------------------------
// Workspace & settings
// ---------------------------------------------------------------------------

export interface WorkspaceSettings {
  id: string
  name: string
  logoUrl: string | null
  timezone: string
  dateFormat: string
  defaultLanguage: string
  createdAt: string
  updatedAt: string
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: 'admin' | 'editor' | 'viewer'
  avatarUrl: string | null
  invitedAt: string
  joinedAt: string | null
  lastActiveAt: string | null
}

export interface Integration {
  id: string
  name: 'attio' | 'granola' | 'slack'
  enabled: boolean
  config: Record<string, unknown>
  lastSyncedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ApiKey {
  id: string
  name: string
  keyPrefix: string
  createdBy: string
  lastUsedAt: string | null
  expiresAt: string | null
  createdAt: string
}

export interface AuditLogEntry {
  id: string
  action: string
  actorEmail: string
  ipAddress: string
  userAgent: string
  metadata: Record<string, unknown>
  createdAt: string
}

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

// ---------------------------------------------------------------------------
// Filters & misc
// ---------------------------------------------------------------------------

export interface CompanyFilters {
  industry: string | null
  planTier: string | null
  healthScoreMin: number | null
  healthScoreMax: number | null
  country: string | null
  status: string | null
}

export type ThemeMode = 'light' | 'dark'
export type SupportedLocale = 'en' | 'es' | 'fr' | 'de'
