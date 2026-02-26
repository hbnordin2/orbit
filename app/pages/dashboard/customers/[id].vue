<template>
  <div class="customer-detail">
    <!-- ===================================================================== -->
    <!-- Back Navigation -->
    <!-- ===================================================================== -->
    <v-btn
      variant="text"
      color="grey"
      size="small"
      class="mb-4"
      to="/dashboard/customers"
      prepend-icon="mdi-arrow-left"
    >
      Back to Customers
    </v-btn>

    <!-- ===================================================================== -->
    <!-- Loading State -->
    <!-- ===================================================================== -->
    <div v-if="loading" class="py-12 text-center">
      <v-progress-circular indeterminate color="indigo" size="48" />
      <p class="text-body-2 text-medium-emphasis mt-4">Loading customer data...</p>
    </div>

    <template v-else-if="company">
      <!-- =================================================================== -->
      <!-- Company Header -->
      <!-- =================================================================== -->
      <v-card class="company-header mb-6 pa-6" rounded="xl" variant="outlined">
        <v-row align="center">
          <v-col cols="12" md="7">
            <div class="d-flex align-center ga-4 flex-wrap">
              <v-avatar
                size="72"
                :color="company.logoUrl ? undefined : 'indigo'"
                variant="tonal"
                rounded="xl"
              >
                <v-img v-if="company.logoUrl" :src="company.logoUrl" />
                <span v-else class="text-h4 font-weight-bold">{{ company.name.charAt(0) }}</span>
              </v-avatar>
              <div>
                <h1 class="text-h4 font-weight-bold mb-1">{{ company.name }}</h1>
                <div class="d-flex align-center ga-2 flex-wrap">
                  <a
                    :href="`https://${company.domain}`"
                    target="_blank"
                    class="text-body-2 text-indigo-lighten-1 text-decoration-none"
                  >
                    {{ company.domain }}
                    <v-icon icon="mdi-open-in-new" size="12" />
                  </a>
                  <v-chip size="small" variant="tonal" color="indigo">
                    {{ company.industry }}
                  </v-chip>
                  <v-chip size="small" variant="tonal" :color="getPlanColor(company.planTier)">
                    {{ company.planTier }}
                  </v-chip>
                  <v-chip size="small" variant="tonal" :color="getStatusColor(company.status)">
                    {{ company.status }}
                  </v-chip>
                </div>
              </div>
            </div>
          </v-col>

          <!-- Health Gauge -->
          <v-col cols="12" md="3">
            <div class="d-flex justify-center">
              <v-chart
                :option="healthGaugeOption"
                :autoresize="true"
                style="width: 180px; height: 160px"
              />
            </div>
          </v-col>

          <!-- Location -->
          <v-col cols="12" md="2">
            <div class="text-center">
              <v-icon icon="mdi-map-marker" color="indigo" size="28" class="mb-1" />
              <div class="text-body-2 font-weight-medium">{{ company.city }}</div>
              <div class="text-caption text-medium-emphasis">{{ company.country }}</div>
            </div>
          </v-col>
        </v-row>
      </v-card>

      <!-- =================================================================== -->
      <!-- Stats Row -->
      <!-- =================================================================== -->
      <v-row class="mb-6" dense>
        <v-col
          v-for="stat in companyStats"
          :key="stat.label"
          cols="6"
          sm="4"
          md="2"
        >
          <v-card class="stat-card pa-4 text-center" rounded="xl" variant="outlined">
            <div class="text-h5 font-weight-bold mb-1" :style="{ color: stat.color }">
              {{ stat.value }}
            </div>
            <div class="text-caption text-medium-emphasis">{{ stat.label }}</div>
          </v-card>
        </v-col>
      </v-row>

      <!-- =================================================================== -->
      <!-- Tabs -->
      <!-- =================================================================== -->
      <v-card rounded="xl" variant="outlined">
        <v-tabs v-model="activeTab" color="indigo" bg-color="transparent">
          <v-tab value="overview" prepend-icon="mdi-view-dashboard-outline">Overview</v-tab>
          <v-tab value="conversations" prepend-icon="mdi-message-text-outline">
            Conversations
            <v-badge :content="conversations.length" color="indigo" inline class="ml-1" />
          </v-tab>
          <v-tab value="notes" prepend-icon="mdi-note-outline">
            Notes
            <v-badge :content="notes.length" color="indigo" inline class="ml-1" />
          </v-tab>
          <v-tab value="feedback" prepend-icon="mdi-comment-alert-outline">
            Feedback
            <v-badge :content="feedbackItems.length" color="indigo" inline class="ml-1" />
          </v-tab>
          <v-tab value="files" prepend-icon="mdi-folder-outline">
            Files
            <v-badge :content="mediaFiles.length" color="indigo" inline class="ml-1" />
          </v-tab>
        </v-tabs>

        <v-divider />

        <v-tabs-window v-model="activeTab">
          <!-- =============================================================== -->
          <!-- Overview Tab -->
          <!-- =============================================================== -->
          <v-tabs-window-item value="overview">
            <v-card-text>
              <v-row>
                <!-- Activity Timeline -->
                <v-col cols="12" md="6">
                  <h3 class="text-h6 font-weight-bold mb-4">Recent Activity</h3>
                  <v-timeline density="compact" side="end" truncate-line="both">
                    <v-timeline-item
                      v-for="event in timelineEvents"
                      :key="event.id"
                      :dot-color="event.color"
                      size="small"
                    >
                      <template #icon>
                        <v-icon :icon="event.icon" size="14" />
                      </template>
                      <div class="mb-4">
                        <div class="text-body-2 font-weight-medium">{{ event.title }}</div>
                        <div class="text-caption text-medium-emphasis">{{ event.description }}</div>
                        <div class="text-caption text-medium-emphasis mt-1">
                          {{ formatDate(event.date) }}
                        </div>
                      </div>
                    </v-timeline-item>
                  </v-timeline>
                </v-col>

                <!-- Health Trend Chart -->
                <v-col cols="12" md="6">
                  <h3 class="text-h6 font-weight-bold mb-4">Health Score Trend</h3>
                  <v-chart
                    :option="healthTrendOption"
                    :autoresize="true"
                    style="height: 300px; width: 100%"
                  />
                </v-col>
              </v-row>
            </v-card-text>
          </v-tabs-window-item>

          <!-- =============================================================== -->
          <!-- Conversations Tab -->
          <!-- =============================================================== -->
          <v-tabs-window-item value="conversations">
            <v-card-text>
              <v-list v-if="conversations.length > 0" lines="three">
                <v-list-item
                  v-for="conv in conversations"
                  :key="conv.id"
                  :to="`/dashboard/conversations/${conv.id}`"
                  class="mb-2 rounded-lg"
                  border
                >
                  <template #prepend>
                    <v-avatar :color="getSourceColor(conv.source)" variant="tonal" size="40">
                      <v-icon :icon="getSourceIcon(conv.source)" size="20" />
                    </v-avatar>
                  </template>
                  <v-list-item-title class="font-weight-medium">{{ conv.title }}</v-list-item-title>
                  <v-list-item-subtitle>
                    {{ conv.aiSummary ? truncate(conv.aiSummary, 120) : 'No summary available' }}
                  </v-list-item-subtitle>
                  <template #append>
                    <div class="d-flex flex-column align-end ga-1">
                      <v-chip
                        size="x-small"
                        :color="getSentimentColor(conv.sentimentScore)"
                        variant="tonal"
                      >
                        {{ getSentimentLabel(conv.sentimentScore) }}
                      </v-chip>
                      <span class="text-caption text-medium-emphasis">
                        {{ formatDate(conv.recordedAt) }}
                      </span>
                    </div>
                  </template>
                </v-list-item>
              </v-list>
              <div v-else class="text-center py-12">
                <v-icon icon="mdi-message-text-outline" size="48" color="grey-darken-1" />
                <p class="text-body-2 text-medium-emphasis mt-2">No conversations yet</p>
              </div>
            </v-card-text>
          </v-tabs-window-item>

          <!-- =============================================================== -->
          <!-- Notes Tab -->
          <!-- =============================================================== -->
          <v-tabs-window-item value="notes">
            <v-card-text>
              <v-list v-if="notes.length > 0" lines="three">
                <v-list-item
                  v-for="note in notes"
                  :key="note.id"
                  class="mb-2 rounded-lg"
                  border
                >
                  <template #prepend>
                    <v-avatar color="indigo" variant="tonal" size="40">
                      <v-icon icon="mdi-note-text-outline" size="20" />
                    </v-avatar>
                  </template>
                  <v-list-item-title class="font-weight-medium">
                    {{ note.title }}
                    <v-icon v-if="note.isPinned" icon="mdi-pin" size="14" color="amber" class="ml-1" />
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    {{ truncate(note.contentMarkdown, 120) }}
                  </v-list-item-subtitle>
                  <template #append>
                    <div class="d-flex flex-column align-end ga-1">
                      <div class="d-flex ga-1">
                        <v-chip
                          v-for="tag in note.tags.slice(0, 2)"
                          :key="tag"
                          size="x-small"
                          variant="tonal"
                          color="indigo"
                        >
                          {{ tag }}
                        </v-chip>
                      </div>
                      <span class="text-caption text-medium-emphasis">
                        {{ formatDate(note.updatedAt) }}
                      </span>
                    </div>
                  </template>
                </v-list-item>
              </v-list>
              <div v-else class="text-center py-12">
                <v-icon icon="mdi-note-outline" size="48" color="grey-darken-1" />
                <p class="text-body-2 text-medium-emphasis mt-2">No notes yet</p>
              </div>
            </v-card-text>
          </v-tabs-window-item>

          <!-- =============================================================== -->
          <!-- Feedback Tab -->
          <!-- =============================================================== -->
          <v-tabs-window-item value="feedback">
            <v-card-text>
              <v-list v-if="feedbackItems.length > 0" lines="three">
                <v-list-item
                  v-for="fb in feedbackItems"
                  :key="fb.id"
                  class="mb-2 rounded-lg"
                  border
                >
                  <template #prepend>
                    <v-avatar :color="getPriorityColor(fb.priority)" variant="tonal" size="40">
                      <span class="text-caption font-weight-bold">{{ fb.priority }}</span>
                    </v-avatar>
                  </template>
                  <v-list-item-title class="font-weight-medium">{{ fb.title }}</v-list-item-title>
                  <v-list-item-subtitle>{{ truncate(fb.description, 120) }}</v-list-item-subtitle>
                  <template #append>
                    <div class="d-flex flex-column align-end ga-1">
                      <v-chip
                        size="x-small"
                        :color="getFeedbackStatusColor(fb.status)"
                        variant="tonal"
                      >
                        {{ fb.status.replace('_', ' ') }}
                      </v-chip>
                      <v-chip size="x-small" variant="tonal">{{ fb.category }}</v-chip>
                    </div>
                  </template>
                </v-list-item>
              </v-list>
              <div v-else class="text-center py-12">
                <v-icon icon="mdi-comment-alert-outline" size="48" color="grey-darken-1" />
                <p class="text-body-2 text-medium-emphasis mt-2">No feedback items</p>
              </div>
            </v-card-text>
          </v-tabs-window-item>

          <!-- =============================================================== -->
          <!-- Files Tab -->
          <!-- =============================================================== -->
          <v-tabs-window-item value="files">
            <v-card-text>
              <v-row v-if="mediaFiles.length > 0">
                <v-col
                  v-for="file in mediaFiles"
                  :key="file.id"
                  cols="6"
                  sm="4"
                  md="3"
                >
                  <v-card class="file-card" rounded="lg" variant="outlined">
                    <div class="file-thumbnail d-flex align-center justify-center" style="height: 120px; background: rgba(255,255,255,0.03)">
                      <v-icon
                        :icon="getFileIcon(file.mimeType)"
                        :color="getFileColor(file.mimeType)"
                        size="48"
                      />
                    </div>
                    <v-card-text class="pa-3">
                      <div class="text-body-2 font-weight-medium text-truncate">
                        {{ file.originalName }}
                      </div>
                      <div class="text-caption text-medium-emphasis">
                        {{ formatFileSize(file.sizeBytes) }} &bull; {{ formatDate(file.createdAt) }}
                      </div>
                    </v-card-text>
                  </v-card>
                </v-col>
              </v-row>
              <div v-else class="text-center py-12">
                <v-icon icon="mdi-folder-outline" size="48" color="grey-darken-1" />
                <p class="text-body-2 text-medium-emphasis mt-2">No files uploaded</p>
              </div>
            </v-card-text>
          </v-tabs-window-item>
        </v-tabs-window>
      </v-card>
    </template>

    <!-- ===================================================================== -->
    <!-- Not Found -->
    <!-- ===================================================================== -->
    <v-card v-else class="pa-12 text-center" rounded="xl" variant="outlined">
      <v-icon icon="mdi-alert-circle-outline" size="64" color="grey-darken-1" class="mb-4" />
      <h2 class="text-h5 mb-2">Customer Not Found</h2>
      <p class="text-body-2 text-medium-emphasis mb-4">
        The customer you're looking for doesn't exist or has been removed.
      </p>
      <v-btn variant="flat" color="indigo" to="/dashboard/customers">Back to Customers</v-btn>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { GaugeChart, LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { Company, Conversation, Note, FeedbackItem, MediaFile } from '~/types'

use([GaugeChart, LineChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

definePageMeta({
  layout: 'dashboard',
})

const route = useRoute()
const companyId = computed(() => route.params.id as string)

useHead({
  title: computed(() => company.value?.name || 'Customer Detail'),
})

// ---------------------------------------------------------------------------
// Loading / data
// ---------------------------------------------------------------------------
const loading = ref(true)
const activeTab = ref('overview')

// In a real app this would be an Apollo useQuery
const company = ref<Company | null>(null)
const conversations = ref<Conversation[]>([])
const notes = ref<Note[]>([])
const feedbackItems = ref<FeedbackItem[]>([])
const mediaFiles = ref<MediaFile[]>([])

onMounted(async () => {
  // Simulated API call
  await new Promise((resolve) => setTimeout(resolve, 600))

  company.value = {
    id: companyId.value,
    name: 'Acme Corp',
    domain: 'acme.com',
    logoUrl: null,
    industry: 'SaaS',
    planTier: 'enterprise',
    healthScore: 85,
    mrr: 12500,
    country: 'United States',
    city: 'San Francisco',
    latitude: 37.77,
    longitude: -122.42,
    employeeCount: 250,
    foundedYear: 2018,
    status: 'active',
    createdAt: '2024-01-15',
    updatedAt: '2025-02-20',
  }

  conversations.value = [
    { id: 'conv-1', title: 'Q4 Review & Roadmap Discussion', companyId: companyId.value, source: 'granola', videoUrl: null, durationSeconds: 2400, transcriptText: '', aiSummary: 'Discussed Q4 performance metrics, product roadmap for 2025, and expansion plans. Customer expressed strong interest in AI features.', sentimentScore: 0.7, participantIds: [], recordedAt: '2025-02-15', createdAt: '2025-02-15' },
    { id: 'conv-2', title: 'Support Escalation: API Integration', companyId: companyId.value, source: 'manual', videoUrl: null, durationSeconds: 1800, transcriptText: '', aiSummary: 'Resolved API rate limiting issue. Customer needs higher throughput for enterprise workloads.', sentimentScore: 0.2, participantIds: [], recordedAt: '2025-02-10', createdAt: '2025-02-10' },
    { id: 'conv-3', title: 'Monthly Check-in', companyId: companyId.value, source: 'recording', videoUrl: 'https://example.com/video.mp4', durationSeconds: 3600, transcriptText: '', aiSummary: 'Routine check-in. Customer is happy with recent features but wants better reporting capabilities.', sentimentScore: 0.5, participantIds: [], recordedAt: '2025-01-28', createdAt: '2025-01-28' },
  ]

  notes.value = [
    { id: 'n-1', title: 'Expansion opportunity notes', contentHtml: '<p>Discussed potential upsell...</p>', contentMarkdown: 'Discussed potential upsell to 500 seats. Budget approval expected Q2.', companyId: companyId.value, company: null, contactId: null, contact: null, authorName: 'Sarah Chen', tags: ['expansion', 'upsell'], isPinned: true, createdAt: '2025-02-18', updatedAt: '2025-02-18' },
    { id: 'n-2', title: 'Technical requirements for SSO', contentHtml: '<p>Customer requires SAML...</p>', contentMarkdown: 'Customer requires SAML SSO with Okta integration. Need to scope the work for Q2.', companyId: companyId.value, company: null, contactId: null, contact: null, authorName: 'Alex Kim', tags: ['technical', 'sso'], isPinned: false, createdAt: '2025-02-05', updatedAt: '2025-02-05' },
  ]

  feedbackItems.value = [
    { id: 'fb-1', title: 'Better export options for reports', description: 'Need CSV and PDF export with custom date ranges and filtering. CFO needs this for board presentations.', status: 'planned', priority: 'P1', category: 'Reporting', companyId: companyId.value, contactId: 'ct-1', voteCount: 12, themeTags: ['reporting', 'export'], createdAt: '2025-01-20', updatedAt: '2025-02-10' },
    { id: 'fb-2', title: 'Slack integration improvements', description: 'Would like real-time notifications in Slack for health score changes and new feedback.', status: 'under_review', priority: 'P2', category: 'Integrations', companyId: companyId.value, contactId: 'ct-2', voteCount: 8, themeTags: ['slack', 'notifications'], createdAt: '2025-02-01', updatedAt: '2025-02-12' },
  ]

  mediaFiles.value = [
    { id: 'mf-1', filename: 'architecture-diagram.png', originalName: 'architecture-diagram.png', mimeType: 'image/png', sizeBytes: 524288, url: '#', thumbnailUrl: null, companyId: companyId.value, conversationId: null, tags: [], uploadedBy: 'Sarah Chen', createdAt: '2025-02-10' },
    { id: 'mf-2', filename: 'demo-recording.mp4', originalName: 'demo-recording.mp4', mimeType: 'video/mp4', sizeBytes: 15728640, url: '#', thumbnailUrl: null, companyId: companyId.value, conversationId: 'conv-1', tags: [], uploadedBy: 'Alex Kim', createdAt: '2025-02-08' },
    { id: 'mf-3', filename: 'security-requirements.pdf', originalName: 'security-requirements.pdf', mimeType: 'application/pdf', sizeBytes: 1048576, url: '#', thumbnailUrl: null, companyId: companyId.value, conversationId: null, tags: [], uploadedBy: 'Jordan Lee', createdAt: '2025-01-25' },
  ]

  loading.value = false
})

// ---------------------------------------------------------------------------
// Company stats
// ---------------------------------------------------------------------------
const companyStats = computed(() => {
  if (!company.value) return []
  return [
    { label: 'MRR', value: `$${(company.value.mrr / 1000).toFixed(1)}k`, color: '#818cf8' },
    { label: 'Employees', value: company.value.employeeCount.toString(), color: '#2dd4bf' },
    { label: 'Founded', value: company.value.foundedYear.toString(), color: '#fbbf24' },
    { label: 'Contacts', value: '8', color: '#f472b6' },
    { label: 'Conversations', value: conversations.value.length.toString(), color: '#a78bfa' },
    { label: 'Health', value: `${company.value.healthScore}/100`, color: '#4ade80' },
  ]
})

// ---------------------------------------------------------------------------
// Health Gauge Option
// ---------------------------------------------------------------------------
const healthGaugeOption = computed(() => {
  const score = company.value?.healthScore || 0
  return {
    series: [
      {
        type: 'gauge',
        startAngle: 200,
        endAngle: -20,
        min: 0,
        max: 100,
        radius: '100%',
        pointer: { show: false },
        progress: {
          show: true,
          width: 12,
          roundCap: true,
          itemStyle: {
            color: score >= 70 ? '#4ade80' : score >= 40 ? '#fbbf24' : '#ef4444',
          },
        },
        axisLine: {
          lineStyle: { width: 12, color: [[1, 'rgba(255,255,255,0.08)']] },
          roundCap: true,
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        title: {
          offsetCenter: [0, '30%'],
          fontSize: 12,
          color: 'rgba(255,255,255,0.5)',
        },
        detail: {
          offsetCenter: [0, '-5%'],
          fontSize: 32,
          fontWeight: 'bold',
          formatter: '{value}',
          color: 'inherit',
        },
        data: [{ value: score, name: 'Health Score' }],
      },
    ],
  }
})

// ---------------------------------------------------------------------------
// Health Trend Chart
// ---------------------------------------------------------------------------
const healthTrendOption = {
  tooltip: { trigger: 'axis' },
  grid: { top: 20, right: 20, bottom: 30, left: 40 },
  xAxis: {
    type: 'category',
    data: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
    axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
    axisLabel: { color: 'rgba(255,255,255,0.5)' },
  },
  yAxis: {
    type: 'value',
    min: 0,
    max: 100,
    axisLine: { show: false },
    splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
    axisLabel: { color: 'rgba(255,255,255,0.5)' },
  },
  series: [
    {
      type: 'line',
      data: [72, 75, 78, 80, 82, 85],
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { color: '#818cf8', width: 3 },
      itemStyle: { color: '#818cf8' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(129, 140, 248, 0.3)' },
            { offset: 1, color: 'rgba(129, 140, 248, 0.02)' },
          ],
        },
      },
    },
  ],
}

// ---------------------------------------------------------------------------
// Timeline Events
// ---------------------------------------------------------------------------
const timelineEvents = [
  { id: '1', title: 'Q4 Review meeting completed', description: 'Sarah discussed expansion plans with the customer', date: '2025-02-15', color: 'teal', icon: 'mdi-message-text-outline' },
  { id: '2', title: 'Health score increased to 85', description: 'Improved from 82 based on recent engagement', date: '2025-02-12', color: 'success', icon: 'mdi-trending-up' },
  { id: '3', title: 'Support ticket resolved', description: 'API rate limiting issue fixed for enterprise tier', date: '2025-02-10', color: 'amber', icon: 'mdi-check-circle-outline' },
  { id: '4', title: 'New feedback submitted', description: 'Better export options for reports requested', date: '2025-02-01', color: 'pink', icon: 'mdi-comment-alert-outline' },
  { id: '5', title: 'Monthly check-in completed', description: 'Routine review of account health and feature usage', date: '2025-01-28', color: 'indigo', icon: 'mdi-calendar-check-outline' },
  { id: '6', title: 'Plan upgraded to Enterprise', description: 'Moved from Pro tier after successful pilot', date: '2025-01-15', color: 'deep-purple', icon: 'mdi-arrow-up-circle-outline' },
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d, yyyy')
}

function truncate(text: string, length: number): string {
  return text.length > length ? text.slice(0, length) + '...' : text
}

function getPlanColor(plan: string): string {
  switch (plan) {
    case 'enterprise': return 'deep-purple'
    case 'pro': return 'indigo'
    case 'starter': return 'teal'
    default: return 'grey'
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'active': return 'success'
    case 'churned': return 'error'
    default: return 'info'
  }
}

function getSourceColor(source: string): string {
  switch (source) {
    case 'granola': return 'amber'
    case 'recording': return 'teal'
    default: return 'grey'
  }
}

function getSourceIcon(source: string): string {
  switch (source) {
    case 'granola': return 'mdi-grain'
    case 'recording': return 'mdi-video-outline'
    default: return 'mdi-pencil-outline'
  }
}

function getSentimentColor(score: number): string {
  if (score > 0.3) return 'success'
  if (score < -0.3) return 'error'
  return 'grey'
}

function getSentimentLabel(score: number): string {
  if (score > 0.3) return 'Positive'
  if (score < -0.3) return 'Negative'
  return 'Neutral'
}

function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'P0': return 'error'
    case 'P1': return 'warning'
    case 'P2': return 'info'
    default: return 'grey'
  }
}

function getFeedbackStatusColor(status: string): string {
  switch (status) {
    case 'new': return 'info'
    case 'under_review': return 'amber'
    case 'planned': return 'indigo'
    case 'in_progress': return 'teal'
    case 'shipped': return 'success'
    default: return 'grey'
  }
}

function getFileIcon(mimeType: string): string {
  if (mimeType.startsWith('image/')) return 'mdi-image-outline'
  if (mimeType.startsWith('video/')) return 'mdi-video-outline'
  if (mimeType.includes('pdf')) return 'mdi-file-pdf-box'
  return 'mdi-file-outline'
}

function getFileColor(mimeType: string): string {
  if (mimeType.startsWith('image/')) return 'teal'
  if (mimeType.startsWith('video/')) return 'indigo'
  if (mimeType.includes('pdf')) return 'error'
  return 'grey'
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}
</script>

<style lang="scss" scoped>
.customer-detail {
  max-width: 1200px;
  margin: 0 auto;
}

.company-header {
  background: rgba(255, 255, 255, 0.02) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
}

.stat-card {
  background: rgba(255, 255, 255, 0.02) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
}

.file-card {
  background: rgba(255, 255, 255, 0.02) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
  transition: border-color 0.3s ease;
  cursor: pointer;

  &:hover {
    border-color: rgba(99, 102, 241, 0.3) !important;
  }
}
</style>
