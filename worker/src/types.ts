export interface Env {
  DB: D1Database;
  WEBSOCKET: DurableObjectNamespace;
  ENVIRONMENT: string;
}

// ---------------------------------------------------------------------------
// Database row types
// ---------------------------------------------------------------------------

export interface Company {
  id: string;
  name: string;
  domain: string;
  logo_url: string | null;
  industry: string;
  plan_tier: string;
  health_score: number;
  mrr: number;
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  employee_count: number;
  founded_year: number;
  status: "active" | "churned" | "prospect";
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  role: string;
  title: string;
  company_id: string;
  avatar_url: string | null;
  phone: string | null;
  linkedin_url: string | null;
  is_primary: number;
  last_contacted_at: string | null;
  created_at: string;
}

export interface Conversation {
  id: string;
  title: string;
  company_id: string;
  source: "granola" | "manual" | "recording";
  video_url: string | null;
  duration_seconds: number;
  transcript_text: string;
  ai_summary: string | null;
  sentiment_score: number;
  participant_ids: string;
  recorded_at: string;
  created_at: string;
}

export interface ConversationQuote {
  id: string;
  conversation_id: string;
  company_id: string;
  quote_text: string;
  speaker_name: string;
  timestamp_seconds: number;
  sentiment: string;
  topic_tags: string;
  is_starred: number;
  created_at: string;
}

export interface FeedbackItem {
  id: string;
  title: string;
  description: string;
  status: "new" | "under_review" | "planned" | "in_progress" | "shipped";
  priority: "P0" | "P1" | "P2" | "P3";
  category: string;
  company_id: string;
  contact_id: string | null;
  vote_count: number;
  theme_tags: string;
  created_at: string;
  updated_at: string;
}

export interface FeatureRequest {
  id: string;
  name: string;
  description: string;
  status: string;
  priority: string;
  impact_score: number;
  effort_score: number;
  mention_count: number;
  first_requested_at: string;
  target_quarter: string | null;
  created_at: string;
  updated_at: string;
}

export interface FeatureRequestVote {
  id: string;
  feature_request_id: string;
  company_id: string;
  feedback_item_id: string | null;
  created_at: string;
}

export interface Note {
  id: string;
  title: string;
  content_html: string;
  content_markdown: string;
  company_id: string | null;
  contact_id: string | null;
  author_name: string;
  tags: string;
  is_pinned: number;
  created_at: string;
  updated_at: string;
}

export interface MediaFile {
  id: string;
  filename: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  url: string;
  thumbnail_url: string | null;
  company_id: string | null;
  conversation_id: string | null;
  tags: string;
  uploaded_by: string;
  created_at: string;
}

export interface ActivityFeedItem {
  id: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  company_id: string | null;
  actor_name: string;
  metadata: string;
  created_at: string;
}

export interface AiQuery {
  id: string;
  query_text: string;
  last_response_summary: string | null;
  is_saved: number;
  run_count: number;
  last_run_at: string | null;
  created_by: string;
  created_at: string;
}

export interface WorkspaceSettings {
  id: string;
  name: string;
  logo_url: string | null;
  timezone: string;
  date_format: string;
  default_language: string;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "admin" | "editor" | "viewer";
  avatar_url: string | null;
  invited_at: string;
  joined_at: string | null;
  last_active_at: string | null;
}

export interface Integration {
  id: string;
  name: "attio" | "granola" | "slack";
  enabled: number;
  config: string;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiKey {
  id: string;
  name: string;
  key_prefix: string;
  created_by: string;
  last_used_at: string | null;
  expires_at: string | null;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  actor_email: string;
  ip_address: string;
  user_agent: string;
  metadata: string;
  created_at: string;
}

export interface NotificationPreference {
  id: string;
  user_email: string;
  email_enabled: number;
  slack_enabled: number;
  digest_frequency: "daily" | "weekly" | "never";
  notify_new_conversation: number;
  notify_feedback: number;
  notify_health_change: number;
  notify_ai_insight: number;
  created_at: string;
  updated_at: string;
}
