<template>
  <div class="conversations-page">
    <!-- Header -->
    <div class="page-header">
      <div class="d-flex align-center ga-3">
        <h6 class="page-title">Conversations</h6>
        <span class="count-badge">{{ filteredConversations.length }}</span>
      </div>
      <v-btn class="add-btn" size="small" prepend-icon="mdi-plus">
        Add Conversation
      </v-btn>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <v-text-field
        v-model="searchQuery"
        placeholder="Search conversations..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        hide-details
        clearable
        class="filter-input filter-search"
      />

      <v-autocomplete
        v-model="filters.companyId"
        :items="companyOptions"
        item-title="name"
        item-value="id"
        placeholder="Customer"
        variant="outlined"
        density="compact"
        hide-details
        clearable
        class="filter-input filter-customer"
      />

      <div class="filter-chips">
        <v-chip-group v-model="filters.source" selected-class="chip-active">
          <v-chip value="granola" size="small" filter variant="outlined" class="filter-chip">
            <v-icon start size="14" icon="mdi-grain" />
            Granola
          </v-chip>
          <v-chip value="manual" size="small" filter variant="outlined" class="filter-chip">
            <v-icon start size="14" icon="mdi-pencil-outline" />
            Manual
          </v-chip>
          <v-chip value="recording" size="small" filter variant="outlined" class="filter-chip">
            <v-icon start size="14" icon="mdi-video-outline" />
            Recording
          </v-chip>
        </v-chip-group>
      </div>

      <div class="sort-group">
        <span class="sort-label">Sort:</span>
        <v-chip-group v-model="sortField" mandatory selected-class="chip-active">
          <v-chip value="recordedAt" size="small" filter variant="outlined" class="filter-chip">Date</v-chip>
          <v-chip value="sentimentScore" size="small" filter variant="outlined" class="filter-chip">Sentiment</v-chip>
          <v-chip value="durationSeconds" size="small" filter variant="outlined" class="filter-chip">Duration</v-chip>
        </v-chip-group>
      </div>
    </div>

    <!-- Conversation List -->
    <div v-if="paginatedConversations.length > 0" class="conversation-list-container">
      <component
        :is="'router-link'"
        v-for="conv in paginatedConversations"
        :key="conv.id"
        :to="`/dashboard/conversations/${conv.id}`"
        class="conversation-row"
      >
        <!-- Source icon -->
        <div class="conv-source-icon">
          <v-icon :icon="getSourceIcon(conv.source)" size="16" :style="{ color: getSourceHex(conv.source) }" />
        </div>

        <!-- Main content -->
        <div class="conv-content">
          <div class="conv-top-line">
            <span class="conv-title">{{ conv.title }}</span>
            <span class="conv-customer-chip">{{ conv.company?.name || 'Unknown' }}</span>
            <span class="conv-date">{{ formatDate(conv.recordedAt) }}</span>
          </div>
          <div class="conv-summary">
            {{ conv.aiSummary || 'No summary available.' }}
          </div>
        </div>

        <!-- Right meta -->
        <div class="conv-meta">
          <span class="sentiment-dot" :style="{ background: getSentimentHex(conv.sentimentScore) }" :title="getSentimentLabel(conv.sentimentScore)" />
          <span class="conv-duration">{{ formatDuration(conv.durationSeconds) }}</span>
        </div>
      </component>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <v-icon icon="mdi-message-text-outline" size="40" class="empty-icon" />
      <p class="empty-title">No conversations found</p>
      <p class="empty-sub">Try adjusting your filters or add a new conversation.</p>
      <button class="empty-clear" @click="clearFilters">Clear All Filters</button>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="d-flex justify-center mt-5">
      <v-pagination
        v-model="currentPage"
        :length="totalPages"
        :total-visible="7"
        density="compact"
        rounded="lg"
        class="orbit-pagination"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import type { Conversation, Company } from '~/types'

definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'Conversations',
})

// ---------------------------------------------------------------------------
// Company options for filter
// ---------------------------------------------------------------------------
const companyOptions = ref<Pick<Company, 'id' | 'name'>[]>([
  { id: '1', name: 'Acme Corp' },
  { id: '2', name: 'BritTech Ltd' },
  { id: '3', name: 'ParisData' },
  { id: '4', name: 'TokyoAI' },
  { id: '5', name: 'SGFinance' },
  { id: '6', name: 'NYC Systems' },
])

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------
const conversations = ref<(Conversation & { company?: Company })[]>([
  { id: 'conv-1', title: 'Q4 Review & Roadmap Discussion', companyId: '1', company: { id: '1', name: 'Acme Corp', domain: 'acme.com', logoUrl: null, industry: 'SaaS', planTier: 'enterprise', healthScore: 85, mrr: 12500, country: 'US', city: 'SF', latitude: 0, longitude: 0, employeeCount: 250, foundedYear: 2018, status: 'active', createdAt: '', updatedAt: '' }, source: 'granola', videoUrl: null, durationSeconds: 2400, transcriptText: '', aiSummary: 'Discussed Q4 performance metrics, product roadmap for 2025, and expansion plans. Customer expressed strong interest in AI features and asked about timeline for the insights module.', sentimentScore: 0.72, participantIds: ['p1', 'p2', 'p3'], recordedAt: '2025-02-20', createdAt: '2025-02-20' },
  { id: 'conv-2', title: 'Support Escalation: API Integration', companyId: '2', company: { id: '2', name: 'BritTech Ltd', domain: 'brittech.co.uk', logoUrl: null, industry: 'FinTech', planTier: 'pro', healthScore: 72, mrr: 8900, country: 'UK', city: 'London', latitude: 0, longitude: 0, employeeCount: 120, foundedYear: 2019, status: 'active', createdAt: '', updatedAt: '' }, source: 'manual', videoUrl: null, durationSeconds: 1800, transcriptText: '', aiSummary: 'Resolved API rate limiting issue. Customer needs higher throughput for enterprise workloads. Action item: increase rate limit for their tier.', sentimentScore: 0.15, participantIds: ['p1', 'p4'], recordedAt: '2025-02-18', createdAt: '2025-02-18' },
  { id: 'conv-3', title: 'Monthly Check-in with TokyoAI', companyId: '4', company: { id: '4', name: 'TokyoAI', domain: 'tokyoai.jp', logoUrl: null, industry: 'AI/ML', planTier: 'enterprise', healthScore: 92, mrr: 18000, country: 'JP', city: 'Tokyo', latitude: 0, longitude: 0, employeeCount: 500, foundedYear: 2017, status: 'active', createdAt: '', updatedAt: '' }, source: 'recording', videoUrl: 'https://example.com/video.mp4', durationSeconds: 3600, transcriptText: '', aiSummary: 'Routine monthly check-in. Customer is very satisfied with product. Planning to expand usage to 3 more teams. Discussed custom integrations for their ML pipeline.', sentimentScore: 0.85, participantIds: ['p1', 'p2', 'p5', 'p6', 'p7'], recordedAt: '2025-02-15', createdAt: '2025-02-15' },
  { id: 'conv-4', title: 'Churn Risk Discussion: SGFinance', companyId: '5', company: { id: '5', name: 'SGFinance', domain: 'sgfinance.sg', logoUrl: null, industry: 'FinTech', planTier: 'pro', healthScore: 32, mrr: 6700, country: 'SG', city: 'Singapore', latitude: 0, longitude: 0, employeeCount: 80, foundedYear: 2021, status: 'active', createdAt: '', updatedAt: '' }, source: 'granola', videoUrl: null, durationSeconds: 2700, transcriptText: '', aiSummary: 'Customer expressed frustration with slow response times and missing compliance features. Considering alternatives. Urgent action needed to retain the account.', sentimentScore: -0.45, participantIds: ['p1', 'p3', 'p8'], recordedAt: '2025-02-12', createdAt: '2025-02-12' },
  { id: 'conv-5', title: 'Product Demo for ParisData', companyId: '3', company: { id: '3', name: 'ParisData', domain: 'parisdata.fr', logoUrl: null, industry: 'Analytics', planTier: 'starter', healthScore: 55, mrr: 3200, country: 'FR', city: 'Paris', latitude: 0, longitude: 0, employeeCount: 45, foundedYear: 2020, status: 'active', createdAt: '', updatedAt: '' }, source: 'recording', videoUrl: 'https://example.com/demo.mp4', durationSeconds: 1500, transcriptText: '', aiSummary: 'Showed new analytics dashboard features. Customer interested in upgrading to Pro tier. Needs French localization before committing.', sentimentScore: 0.42, participantIds: ['p2', 'p9'], recordedAt: '2025-02-08', createdAt: '2025-02-08' },
  { id: 'conv-6', title: 'Annual Contract Renewal: NYC Systems', companyId: '6', company: { id: '6', name: 'NYC Systems', domain: 'nycsystems.com', logoUrl: null, industry: 'SaaS', planTier: 'enterprise', healthScore: 88, mrr: 22000, country: 'US', city: 'New York', latitude: 0, longitude: 0, employeeCount: 350, foundedYear: 2016, status: 'active', createdAt: '', updatedAt: '' }, source: 'manual', videoUrl: null, durationSeconds: 4200, transcriptText: '', aiSummary: 'Discussed 2-year renewal with 15% volume discount. Customer wants SSO and audit log before signing. Legal review expected in 2 weeks.', sentimentScore: 0.58, participantIds: ['p1', 'p3', 'p10', 'p11'], recordedAt: '2025-02-05', createdAt: '2025-02-05' },
  { id: 'conv-7', title: 'Onboarding Kickoff: DubaiCloud', companyId: '12', company: { id: '12', name: 'DubaiCloud', domain: 'dubaicloud.ae', logoUrl: null, industry: 'Infrastructure', planTier: 'pro', healthScore: 83, mrr: 9500, country: 'AE', city: 'Dubai', latitude: 0, longitude: 0, employeeCount: 110, foundedYear: 2019, status: 'active', createdAt: '', updatedAt: '' }, source: 'granola', videoUrl: null, durationSeconds: 3000, transcriptText: '', aiSummary: 'First onboarding session with the DubaiCloud team. Covered core features, integration setup, and migration plan. Team is excited about the AI insights capabilities.', sentimentScore: 0.68, participantIds: ['p2', 'p4', 'p12'], recordedAt: '2025-02-01', createdAt: '2025-02-01' },
])

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------
const searchQuery = ref('')
const filters = reactive({
  companyId: null as string | null,
  dateFrom: '',
  dateTo: '',
  source: null as string | null,
  sentimentRange: [-1, 1] as [number, number],
})

const sortField = ref<string>('recordedAt')

// ---------------------------------------------------------------------------
// Filtered conversations
// ---------------------------------------------------------------------------
const filteredConversations = computed(() => {
  let result = [...conversations.value]

  // Text search
  if (searchQuery.value?.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    result = result.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.aiSummary?.toLowerCase().includes(q) ||
        c.transcriptText.toLowerCase().includes(q),
    )
  }

  // Company filter
  if (filters.companyId) {
    result = result.filter((c) => c.companyId === filters.companyId)
  }

  // Date range
  if (filters.dateFrom) {
    const from = new Date(filters.dateFrom)
    result = result.filter((c) => new Date(c.recordedAt) >= from)
  }
  if (filters.dateTo) {
    const to = new Date(filters.dateTo)
    result = result.filter((c) => new Date(c.recordedAt) <= to)
  }

  // Source filter
  if (filters.source) {
    result = result.filter((c) => c.source === filters.source)
  }

  // Sentiment range
  result = result.filter(
    (c) => c.sentimentScore >= filters.sentimentRange[0] && c.sentimentScore <= filters.sentimentRange[1],
  )

  // Sort
  const field = sortField.value as keyof Conversation
  result.sort((a, b) => {
    const aVal = a[field]
    const bVal = b[field]
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return bVal.localeCompare(aVal)
    }
    return (bVal as number) - (aVal as number)
  })

  return result
})

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------
const currentPage = ref(1)
const pageSize = 10
const totalPages = computed(() => Math.ceil(filteredConversations.value.length / pageSize))
const paginatedConversations = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredConversations.value.slice(start, start + pageSize)
})

watch([searchQuery, filters, sortField], () => {
  currentPage.value = 1
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d, yyyy')
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  if (m >= 60) {
    const h = Math.floor(m / 60)
    const rem = m % 60
    return `${h}h ${rem}m`
  }
  return `${m}m`
}

function getSourceIcon(source: string): string {
  switch (source) {
    case 'granola': return 'mdi-grain'
    case 'recording': return 'mdi-video-outline'
    default: return 'mdi-pencil-outline'
  }
}

function getSourceHex(source: string): string {
  switch (source) {
    case 'granola': return '#F5A35C'
    case 'recording': return '#7DE2D1'
    default: return 'rgba(255,255,255,0.4)'
  }
}

function getSentimentHex(score: number): string {
  if (score > 0.3) return '#7DCEA0'
  if (score < -0.3) return '#F66D6D'
  return '#F5A35C'
}

function getSentimentLabel(score: number): string {
  if (score > 0.3) return 'Positive'
  if (score < -0.3) return 'Negative'
  return 'Neutral'
}

function clearFilters() {
  searchQuery.value = ''
  filters.companyId = null
  filters.dateFrom = ''
  filters.dateTo = ''
  filters.source = null
  filters.sentimentRange = [-1, 1]
}
</script>

<style lang="scss" scoped>
.conversations-page {
  max-width: 1200px;
  margin: 0 auto;
}

/* ── Header ── */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.page-title {
  font-size: 16px;
  font-weight: 600;
  color: #dfe1e6;
  line-height: 1;
}

.count-badge {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.07);
  padding: 2px 8px;
  border-radius: 10px;
}

.add-btn {
  background: #36A2EF !important;
  color: #fff !important;
  font-size: 13px;
  font-weight: 500;
  text-transform: none;
  letter-spacing: 0;
  border-radius: 6px;
  box-shadow: none;

  &:hover {
    background: #2b8ed6 !important;
  }
}

/* ── Filter Bar ── */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.filter-input {
  :deep(.v-field) {
    background: #1d1e24;
    border: 1px solid rgba(255, 255, 255, 0.07);
    border-radius: 6px;
    font-size: 13px;
    min-height: 34px;
    color: #dfe1e6;
  }

  :deep(.v-field__outline) {
    display: none;
  }

  :deep(.v-field--focused) {
    border-color: #36A2EF;
  }

  :deep(input::placeholder) {
    color: rgba(255, 255, 255, 0.35);
  }

  :deep(.v-icon) {
    color: rgba(255, 255, 255, 0.35);
    font-size: 16px;
  }
}

.filter-search {
  flex: 0 0 220px;
}

.filter-customer {
  flex: 0 0 160px;
}

.filter-chips {
  :deep(.v-chip-group) {
    gap: 0;
  }
}

.filter-chip {
  font-size: 12px !important;
  height: 28px !important;
  border-color: rgba(255, 255, 255, 0.1) !important;
  color: rgba(255, 255, 255, 0.5) !important;
  background: transparent !important;
  font-weight: 400;
  border-radius: 6px !important;

  .v-icon {
    color: rgba(255, 255, 255, 0.35);
  }
}

.chip-active {
  background: rgba(54, 162, 239, 0.12) !important;
  border-color: rgba(54, 162, 239, 0.3) !important;
  color: #36A2EF !important;

  .v-icon {
    color: #36A2EF !important;
  }
}

.sort-group {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

.sort-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  white-space: nowrap;
}

/* ── Conversation List ── */
.conversation-list-container {
  background: #1d1e24;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 6px;
  overflow: hidden;
}

.conversation-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  cursor: pointer;
  text-decoration: none;
  color: inherit;
  transition: background 0.15s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.03);
  }
}

.conv-source-icon {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
}

.conv-content {
  flex: 1;
  min-width: 0;
}

.conv-top-line {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 3px;
  flex-wrap: wrap;
}

.conv-title {
  font-size: 14px;
  font-weight: 500;
  color: #dfe1e6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 400px;
}

.conv-customer-chip {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.55);
  background: rgba(255, 255, 255, 0.06);
  padding: 1px 7px;
  border-radius: 3px;
  white-space: nowrap;
}

.conv-date {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.35);
  white-space: nowrap;
  margin-left: auto;
}

.conv-summary {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.4);
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.conv-meta {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 3px;
}

.sentiment-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.conv-duration {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

/* ── Empty State ── */
.empty-state {
  background: #1d1e24;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 6px;
  padding: 48px 24px;
  text-align: center;
}

.empty-icon {
  color: rgba(255, 255, 255, 0.15);
  margin-bottom: 12px;
}

.empty-title {
  font-size: 14px;
  font-weight: 500;
  color: #dfe1e6;
  margin-bottom: 4px;
}

.empty-sub {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 16px;
}

.empty-clear {
  font-size: 13px;
  color: #36A2EF;
  background: none;
  border: none;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

/* ── Pagination ── */
.orbit-pagination {
  :deep(.v-pagination__item) {
    font-size: 12px;
  }

  :deep(.v-btn--active) {
    background: #36A2EF !important;
    color: #fff !important;
  }
}
</style>
