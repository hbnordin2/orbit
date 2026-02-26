<template>
  <div class="feedback-page">
    <!-- ===================================================================== -->
    <!-- Page Header -->
    <!-- ===================================================================== -->
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap ga-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Feedback Board</h1>
        <p class="text-body-2 text-medium-emphasis">
          {{ totalItems }} items across {{ columns.length }} stages
        </p>
      </div>
      <div class="d-flex ga-2">
        <v-btn variant="tonal" color="grey" prepend-icon="mdi-filter-variant">
          Filters
          <v-menu activator="parent" :close-on-content-click="false">
            <v-card class="pa-4" rounded="xl" min-width="320">
              <h3 class="text-subtitle-2 font-weight-bold mb-3">Filter Feedback</h3>
              <!-- Priority -->
              <div class="mb-3">
                <span class="text-caption text-medium-emphasis d-block mb-1">Priority</span>
                <v-chip-group v-model="filterPriority" selected-class="text-primary">
                  <v-chip
                    v-for="p in priorityOptions"
                    :key="p"
                    :value="p"
                    size="small"
                    filter
                    variant="outlined"
                    :color="getPriorityColor(p)"
                  >
                    {{ p }}
                  </v-chip>
                </v-chip-group>
              </div>
              <!-- Category -->
              <v-select
                v-model="filterCategory"
                :items="categoryOptions"
                label="Category"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                rounded="lg"
                class="mb-3"
              />
              <!-- Company Search -->
              <v-text-field
                v-model="filterCompany"
                placeholder="Search by company..."
                variant="outlined"
                density="compact"
                hide-details
                clearable
                rounded="lg"
                prepend-inner-icon="mdi-magnify"
              />
              <v-btn
                variant="text"
                color="primary"
                size="small"
                class="mt-3"
                @click="clearFilters"
              >
                Clear Filters
              </v-btn>
            </v-card>
          </v-menu>
        </v-btn>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- Kanban Board -->
    <!-- ===================================================================== -->
    <div class="kanban-board">
      <div
        v-for="column in columns"
        :key="column.status"
        class="kanban-column"
      >
        <!-- Column Header -->
        <div class="kanban-column-header d-flex align-center justify-space-between pa-4 mb-3">
          <div class="d-flex align-center ga-2">
            <v-icon :icon="column.icon" :color="column.color" size="18" />
            <span class="text-subtitle-2 font-weight-bold">{{ column.label }}</span>
          </div>
          <v-chip size="x-small" :color="column.color" variant="tonal">
            {{ getColumnItems(column.status).length }}
          </v-chip>
        </div>

        <!-- Draggable Cards -->
        <div class="kanban-column-body">
          <ClientOnly>
            <VueDraggable
              v-model="boardData[column.status]"
              group="feedback"
              :animation="200"
              ghost-class="feedback-ghost"
              class="kanban-drop-zone"
              @end="onDragEnd($event, column.status)"
            >
              <v-card
                v-for="element in boardData[column.status]"
                :key="element.id"
                class="feedback-card mb-4 pa-4"
                rounded="lg"
                variant="outlined"
              >
                <!-- Title -->
                <div class="text-subtitle-2 font-weight-bold mb-3">{{ element.title }}</div>

                <!-- Description -->
                <p class="text-caption text-medium-emphasis mb-3 description-truncated">
                  {{ element.description }}
                </p>

                <!-- Priority + Category -->
                <div class="d-flex align-center ga-2 mb-3 flex-wrap">
                  <v-chip
                    size="x-small"
                    :color="getPriorityColor(element.priority)"
                    variant="flat"
                  >
                    {{ element.priority }}
                  </v-chip>
                  <v-chip size="x-small" variant="tonal" color="primary">
                    {{ element.category }}
                  </v-chip>
                </div>

                <!-- Company avatars + date -->
                <div class="d-flex align-center justify-space-between">
                  <div class="d-flex">
                    <v-avatar
                      v-for="(company, idx) in (element.companies || []).slice(0, 3)"
                      :key="company"
                      size="22"
                      color="primary"
                      variant="tonal"
                      class="company-stack-avatar"
                      :style="{ marginLeft: idx > 0 ? '-6px' : '0', zIndex: 3 - idx }"
                    >
                      <span style="font-size: 9px">{{ company.charAt(0) }}</span>
                    </v-avatar>
                    <v-avatar
                      v-if="(element.companies || []).length > 3"
                      size="22"
                      color="grey-darken-2"
                      class="company-stack-avatar"
                      style="margin-left: -6px"
                    >
                      <span style="font-size: 8px">+{{ element.companies.length - 3 }}</span>
                    </v-avatar>
                  </div>
                  <span class="text-caption text-medium-emphasis">
                    {{ formatDate(element.createdAt) }}
                  </span>
                </div>
              </v-card>
            </VueDraggable>

            <template #fallback>
              <div class="kanban-drop-zone">
                <div v-for="n in 2" :key="n" class="feedback-card-skeleton mb-3 pa-3 rounded-lg" />
              </div>
            </template>
          </ClientOnly>

          <!-- Quick Add (only in "New" column) -->
          <div v-if="column.status === 'new'" class="quick-add pa-3 mt-2">
            <v-text-field
              v-model="quickAddTitle"
              placeholder="Quick add feedback..."
              variant="outlined"
              density="compact"
              hide-details
              rounded="lg"
              append-inner-icon="mdi-plus"
              @keyup.enter="handleQuickAdd"
              @click:append-inner="handleQuickAdd"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import { VueDraggable } from 'vue-draggable-plus'
import type { FeedbackItem } from '~/types'

definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'Feedback Board',
})

// ---------------------------------------------------------------------------
// Column definitions
// ---------------------------------------------------------------------------
interface KanbanColumn {
  status: FeedbackItem['status']
  label: string
  icon: string
  color: string
}

const columns: KanbanColumn[] = [
  { status: 'new', label: 'New', icon: 'mdi-inbox-outline', color: 'info' },
  { status: 'under_review', label: 'Under Review', icon: 'mdi-eye-outline', color: 'amber' },
  { status: 'planned', label: 'Planned', icon: 'mdi-calendar-check-outline', color: 'primary' },
  { status: 'in_progress', label: 'In Progress', icon: 'mdi-progress-wrench', color: 'teal' },
  { status: 'shipped', label: 'Shipped', icon: 'mdi-rocket-launch-outline', color: 'success' },
]

// ---------------------------------------------------------------------------
// Extended feedback item with company names
// ---------------------------------------------------------------------------
interface FeedbackCardItem extends FeedbackItem {
  companies: string[]
}

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------
const allFeedback = ref<FeedbackCardItem[]>([
  { id: 'fb-1', title: 'Better export options for reports', description: 'Need CSV and PDF export with custom date ranges and filtering. CFO needs this for board presentations.', status: 'planned', priority: 'P1', category: 'Reporting', companyId: '1', contactId: 'ct-1', voteCount: 12, themeTags: ['reporting', 'export'], createdAt: '2025-01-20', updatedAt: '2025-02-10', companies: ['Acme Corp', 'NYC Systems', 'TokyoAI'] },
  { id: 'fb-2', title: 'Slack integration improvements', description: 'Real-time notifications in Slack for health score changes and new feedback. Also need thread support.', status: 'under_review', priority: 'P2', category: 'Integrations', companyId: '2', contactId: 'ct-2', voteCount: 8, themeTags: ['slack', 'notifications'], createdAt: '2025-02-01', updatedAt: '2025-02-12', companies: ['BritTech Ltd', 'DubaiCloud'] },
  { id: 'fb-3', title: 'Salesforce CRM connector', description: 'Bidirectional sync with Salesforce — push conversation data, pull opportunity info. SOQL query support.', status: 'planned', priority: 'P1', category: 'Integrations', companyId: '4', contactId: 'ct-3', voteCount: 15, themeTags: ['salesforce', 'crm'], createdAt: '2024-12-15', updatedAt: '2025-02-08', companies: ['TokyoAI', 'Acme Corp', 'NYC Systems', 'BritTech Ltd'] },
  { id: 'fb-4', title: 'Custom dashboard widgets', description: 'Allow users to create their own dashboard with configurable KPI cards and chart widgets.', status: 'new', priority: 'P2', category: 'Dashboard', companyId: '6', contactId: 'ct-4', voteCount: 6, themeTags: ['dashboard', 'customization'], createdAt: '2025-02-15', updatedAt: '2025-02-15', companies: ['NYC Systems'] },
  { id: 'fb-5', title: 'Mobile app for iOS/Android', description: 'Need a native mobile app for on-the-go access to customer data, notifications, and quick note-taking.', status: 'new', priority: 'P3', category: 'Mobile', companyId: '3', contactId: 'ct-5', voteCount: 4, themeTags: ['mobile', 'ios', 'android'], createdAt: '2025-02-18', updatedAt: '2025-02-18', companies: ['ParisData', 'AussieDev'] },
  { id: 'fb-6', title: 'SSO with Okta support', description: 'Enterprise SSO using SAML/OIDC with Okta as identity provider. Required for security compliance.', status: 'in_progress', priority: 'P0', category: 'Security', companyId: '1', contactId: 'ct-6', voteCount: 18, themeTags: ['sso', 'security', 'okta'], createdAt: '2024-11-01', updatedAt: '2025-02-20', companies: ['Acme Corp', 'NYC Systems', 'TokyoAI', 'BritTech Ltd', 'DubaiCloud'] },
  { id: 'fb-7', title: 'Bulk data import from CSV', description: 'Allow importing customer data, contacts, and notes from CSV files during onboarding.', status: 'shipped', priority: 'P2', category: 'Data', companyId: '12', contactId: 'ct-7', voteCount: 7, themeTags: ['import', 'csv', 'onboarding'], createdAt: '2024-10-15', updatedAt: '2025-01-30', companies: ['DubaiCloud', 'MumbaiTech'] },
  { id: 'fb-8', title: 'API rate limit documentation', description: 'Clear documentation on API rate limits per tier, with examples and error handling best practices.', status: 'shipped', priority: 'P3', category: 'Documentation', companyId: '2', contactId: 'ct-8', voteCount: 3, themeTags: ['api', 'docs'], createdAt: '2024-11-20', updatedAt: '2025-01-15', companies: ['BritTech Ltd'] },
  { id: 'fb-9', title: 'French language support', description: 'Full localization to French for UI, emails, and reports. Required for Paris-based team adoption.', status: 'in_progress', priority: 'P1', category: 'Localization', companyId: '3', contactId: 'ct-9', voteCount: 5, themeTags: ['i18n', 'french'], createdAt: '2025-01-10', updatedAt: '2025-02-18', companies: ['ParisData'] },
  { id: 'fb-10', title: 'Health score algorithm transparency', description: 'Show users how the health score is calculated with a breakdown of contributing factors and weights.', status: 'under_review', priority: 'P2', category: 'Analytics', companyId: '5', contactId: 'ct-10', voteCount: 9, themeTags: ['health', 'transparency'], createdAt: '2025-02-05', updatedAt: '2025-02-14', companies: ['SGFinance', 'BerlinOps', 'AussieDev'] },
  { id: 'fb-11', title: 'Dark mode improvements', description: 'Better contrast ratios in dark mode. Some charts and badges are hard to read with the current theme.', status: 'new', priority: 'P3', category: 'Design', companyId: '7', contactId: 'ct-11', voteCount: 2, themeTags: ['dark-mode', 'accessibility'], createdAt: '2025-02-20', updatedAt: '2025-02-20', companies: ['BerlinOps'] },
  { id: 'fb-12', title: 'Granola transcript auto-tagging', description: 'Automatically tag imported Granola transcripts with detected topics and customer names from CRM.', status: 'under_review', priority: 'P1', category: 'AI', companyId: '4', contactId: 'ct-12', voteCount: 11, themeTags: ['granola', 'ai', 'tagging'], createdAt: '2025-01-25', updatedAt: '2025-02-16', companies: ['TokyoAI', 'Acme Corp'] },
])

// ---------------------------------------------------------------------------
// Board data: items grouped by status
// ---------------------------------------------------------------------------
const boardData = reactive<Record<FeedbackItem['status'], FeedbackCardItem[]>>({
  new: [],
  under_review: [],
  planned: [],
  in_progress: [],
  shipped: [],
})

// Initialize board from data
function initBoard() {
  const statuses: FeedbackItem['status'][] = ['new', 'under_review', 'planned', 'in_progress', 'shipped']
  for (const status of statuses) {
    boardData[status] = allFeedback.value.filter((f) => f.status === status)
  }
}

// Populate board on mount to avoid SSR hydration mismatch with VueDraggable
onMounted(() => {
  initBoard()
})

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------
const filterPriority = ref<string | null>(null)
const filterCategory = ref<string | null>(null)
const filterCompany = ref('')

const priorityOptions = ['P0', 'P1', 'P2', 'P3']
const categoryOptions = computed(() => [...new Set(allFeedback.value.map((f) => f.category))].sort())

function getColumnItems(status: FeedbackItem['status']): FeedbackCardItem[] {
  let items = boardData[status] || []

  if (filterPriority.value !== null && filterPriority.value !== undefined) {
    const p = priorityOptions[filterPriority.value as unknown as number]
    if (p) items = items.filter((i) => i.priority === p)
  }

  if (filterCategory.value) {
    items = items.filter((i) => i.category === filterCategory.value)
  }

  if (filterCompany.value?.trim()) {
    const q = filterCompany.value.toLowerCase()
    items = items.filter((i) => i.companies.some((c) => c.toLowerCase().includes(q)))
  }

  return items
}

const totalItems = computed(() =>
  Object.values(boardData).reduce((sum, items) => sum + items.length, 0),
)

function clearFilters() {
  filterPriority.value = null
  filterCategory.value = null
  filterCompany.value = ''
}

// ---------------------------------------------------------------------------
// Drag end — update status via REST PATCH (simulated)
// ---------------------------------------------------------------------------
function onDragEnd(_event: unknown, newStatus: FeedbackItem['status']) {
  // Update the status of moved items
  for (const item of boardData[newStatus]) {
    if (item.status !== newStatus) {
      item.status = newStatus
      item.updatedAt = new Date().toISOString()
      // In a real app: await $fetch(`/api/feedback/${item.id}`, { method: 'PATCH', body: { status: newStatus } })
    }
  }
}

// ---------------------------------------------------------------------------
// Quick add
// ---------------------------------------------------------------------------
const quickAddTitle = ref('')

function handleQuickAdd() {
  const title = quickAddTitle.value.trim()
  if (!title) return

  const newItem: FeedbackCardItem = {
    id: `fb-${Date.now()}`,
    title,
    description: '',
    status: 'new',
    priority: 'P3',
    category: 'General',
    companyId: '',
    contactId: '',
    voteCount: 0,
    themeTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    companies: [],
  }

  boardData.new.unshift(newItem)
  allFeedback.value.push(newItem)
  quickAddTitle.value = ''
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d')
}

function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'P0': return 'error'
    case 'P1': return 'warning'
    case 'P2': return 'info'
    default: return 'grey'
  }
}
</script>

<style lang="scss" scoped>
.feedback-page {
  max-width: 100%;
}

// ---------------------------------------------------------------------------
// Kanban board
// ---------------------------------------------------------------------------
.kanban-board {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding-bottom: 16px;
  min-height: calc(100vh - 200px);
}

.kanban-column {
  flex: 0 0 300px;
  min-width: 300px;
  display: flex;
  flex-direction: column;

  @media (min-width: 1280px) {
    flex: 1;
    min-width: 0;
  }
}

.kanban-column-header {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.kanban-column-body {
  flex: 1;
  overflow-y: auto;
  padding: 6px;
}

.kanban-drop-zone {
  min-height: 100px;
}

// ---------------------------------------------------------------------------
// Feedback cards
// ---------------------------------------------------------------------------
.feedback-card {
  background: rgba(255, 255, 255, 0.04) !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
  cursor: grab;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    border-color: rgba(99, 102, 241, 0.3) !important;
  }

  &:active {
    cursor: grabbing;
  }
}

.feedback-ghost {
  opacity: 0.5;
  background: rgba(99, 102, 241, 0.1) !important;
  border-color: rgba(99, 102, 241, 0.5) !important;
}

.description-truncated {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.company-stack-avatar {
  border: 2px solid rgb(var(--v-theme-surface));
}

// ---------------------------------------------------------------------------
// Skeleton placeholder
// ---------------------------------------------------------------------------
.feedback-card-skeleton {
  height: 120px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.7; }
}

// ---------------------------------------------------------------------------
// Quick add
// ---------------------------------------------------------------------------
.quick-add {
  margin-top: 4px;
}
</style>
