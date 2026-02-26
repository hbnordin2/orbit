<template>
  <div class="dashboard">
    <!-- ===================================================================== -->
    <!-- Breadcrumb + Date -->
    <!-- ===================================================================== -->
    <div class="dashboard-topbar">
      <div class="breadcrumb">
        <span class="breadcrumb-muted">Dashboard</span>
        <span class="breadcrumb-sep">/</span>
        <span class="breadcrumb-current">Overview</span>
      </div>
      <div class="topbar-right">
        <span class="topbar-date">{{ formattedToday }}</span>
        <button class="refresh-btn" @click="refreshAll">
          <v-icon icon="mdi-refresh" size="16" />
          Refresh
        </button>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- KPI Row -->
    <!-- ===================================================================== -->
    <div class="kpi-row">
      <div
        v-for="kpi in kpiCards"
        :key="kpi.title"
        class="kpi-card"
      >
        <div class="kpi-top">
          <div class="kpi-icon" :style="{ background: getKpiIconBg(kpi.color) }">
            <v-icon :icon="kpi.icon" size="16" :color="getKpiIconColor(kpi.color)" />
          </div>
          <div
            class="kpi-trend"
            :class="kpi.trend > 0 ? 'trend-up' : kpi.trend < 0 ? 'trend-down' : 'trend-flat'"
          >
            <v-icon
              :icon="kpi.trend > 0 ? 'mdi-arrow-up' : kpi.trend < 0 ? 'mdi-arrow-down' : 'mdi-minus'"
              size="12"
            />
            {{ Math.abs(kpi.trend) }}%
          </div>
        </div>
        <div class="kpi-value">{{ kpi.value }}</div>
        <div class="kpi-label">{{ kpi.title }}</div>
        <div class="kpi-spark">
          <v-chart
            :option="getSparklineOption(kpi.sparkData, kpi.color)"
            :autoresize="true"
            style="height: 32px; width: 100%"
          />
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- Globe + Activity Feed Row -->
    <!-- ===================================================================== -->
    <div class="main-grid">
      <!-- Globe Section -->
      <div class="globe-section">
        <div class="section-label">
          Global Customer Map
          <span class="section-label-sub">{{ companyMarkers.length }} companies across {{ uniqueCountries }} countries</span>
        </div>
        <div class="card globe-card">
          <div class="globe-legend">
            <span class="legend-item"><span class="legend-dot dot-healthy" /> Healthy</span>
            <span class="legend-item"><span class="legend-dot dot-risk" /> At Risk</span>
            <span class="legend-item"><span class="legend-dot dot-critical" /> Critical</span>
          </div>
          <div class="globe-canvas-wrap">
            <canvas
              ref="globeCanvasRef"
              width="700"
              height="700"
              class="dashboard-globe"
            />
          </div>
        </div>
      </div>

      <!-- Right Column: Activity + Conversations -->
      <div class="right-column">
        <!-- Live Activity Feed -->
        <div class="section-label">
          <span class="d-flex align-center" style="gap: 6px">
            <span class="live-dot" />
            Live Activity
          </span>
        </div>
        <div class="card activity-card">
          <div class="activity-list" v-if="activityFeed.length > 0">
            <TransitionGroup name="activity-slide">
              <div
                v-for="item in activityFeed"
                :key="item.id"
                class="activity-row"
              >
                <div class="activity-icon" :style="{ background: getEventIconBg(item.eventType) }">
                  <v-icon :icon="getEventIcon(item.eventType)" size="14" color="white" />
                </div>
                <div class="activity-text">
                  <span class="activity-actor">{{ item.actorName }}</span>
                  {{ getEventLabel(item.eventType) }}
                </div>
                <div class="activity-time">{{ formatTimeAgo(item.createdAt) }}</div>
              </div>
            </TransitionGroup>
          </div>
          <div v-else class="activity-empty">
            No recent activity
          </div>
        </div>

        <!-- Recent Conversations -->
        <div class="section-label" style="margin-top: 16px">Recent Conversations</div>
        <div class="card conversations-card">
          <div
            v-for="conv in recentConversations"
            :key="conv.id"
            class="conversation-row"
          >
            <div class="conv-avatar" :style="{ background: conv.avatarColor }">
              {{ conv.customerName.charAt(0) }}
            </div>
            <div class="conv-content">
              <div class="conv-header">
                <span class="conv-name">{{ conv.customerName }}</span>
                <span class="conv-date">{{ conv.date }}</span>
              </div>
              <div class="conv-summary">{{ conv.summary }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- Conversation Volume Chart -->
    <!-- ===================================================================== -->
    <div class="section-label" style="margin-top: 20px">Conversation Volume</div>
    <div class="card chart-card">
      <v-chart
        :option="volumeChartOption"
        :autoresize="true"
        style="height: 260px; width: 100%"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import createGlobe from 'cobe'
import { format, formatDistanceToNow } from 'date-fns'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { ActivityFeedItem, ConversationQuote, ActivityEventType } from '~/types'

use([LineChart, GridComponent, TooltipComponent, CanvasRenderer])

definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'Command Center',
})

// ---------------------------------------------------------------------------
// Date
// ---------------------------------------------------------------------------
const formattedToday = format(new Date(), 'EEEE, MMMM d, yyyy')

// ---------------------------------------------------------------------------
// Globe
// ---------------------------------------------------------------------------
const globeCanvasRef = ref<HTMLCanvasElement | null>(null)
let globeInstance: ReturnType<typeof createGlobe> | null = null

interface CompanyMarker {
  location: [number, number]
  size: number
  color: [number, number, number]
  name: string
  health: number
}

const companyMarkers = ref<CompanyMarker[]>([
  { location: [37.7749, -122.4194], size: 0.08, color: [0.2, 0.8, 0.4], name: 'Acme Corp', health: 85 },
  { location: [51.5074, -0.1278], size: 0.07, color: [0.2, 0.8, 0.4], name: 'BritTech', health: 78 },
  { location: [48.8566, 2.3522], size: 0.06, color: [0.9, 0.7, 0.1], name: 'ParisData', health: 55 },
  { location: [35.6762, 139.6503], size: 0.07, color: [0.2, 0.8, 0.4], name: 'TokyoAI', health: 92 },
  { location: [1.3521, 103.8198], size: 0.06, color: [0.9, 0.3, 0.2], name: 'SGFinance', health: 32 },
  { location: [-33.8688, 151.2093], size: 0.05, color: [0.2, 0.8, 0.4], name: 'AussieDev', health: 71 },
  { location: [52.52, 13.405], size: 0.06, color: [0.9, 0.7, 0.1], name: 'BerlinOps', health: 48 },
  { location: [40.7128, -74.006], size: 0.08, color: [0.2, 0.8, 0.4], name: 'NYC Systems', health: 88 },
  { location: [19.076, 72.8777], size: 0.07, color: [0.2, 0.8, 0.4], name: 'MumbaiTech', health: 76 },
  { location: [-23.5505, -46.6333], size: 0.05, color: [0.9, 0.7, 0.1], name: 'SaoPauloSoft', health: 60 },
  { location: [55.7558, 37.6173], size: 0.05, color: [0.9, 0.3, 0.2], name: 'MoscowData', health: 28 },
  { location: [25.2048, 55.2708], size: 0.06, color: [0.2, 0.8, 0.4], name: 'DubaiCloud', health: 83 },
])

const uniqueCountries = computed(() => {
  const countries = new Set(companyMarkers.value.map(() => 'country'))
  return companyMarkers.value.length
})

onMounted(() => {
  if (!globeCanvasRef.value) return

  let phi = 0
  globeInstance = createGlobe(globeCanvasRef.value, {
    devicePixelRatio: 2,
    width: 700 * 2,
    height: 700 * 2,
    phi: 0,
    theta: 0.2,
    dark: 1,
    diffuse: 1.2,
    mapSamples: 20000,
    mapBrightness: 5,
    baseColor: [0.25, 0.25, 0.45],
    markerColor: [0.39, 0.4, 0.95],
    glowColor: [0.25, 0.25, 0.5],
    markers: companyMarkers.value.map((m) => ({
      location: m.location,
      size: m.size,
    })),
    onRender: (state) => {
      state.phi = phi
      phi += 0.002
    },
  })
})

onUnmounted(() => {
  globeInstance?.destroy()
})

// ---------------------------------------------------------------------------
// KPI Cards
// ---------------------------------------------------------------------------
interface KpiCard {
  title: string
  value: string
  icon: string
  color: string
  trend: number
  sparkData: number[]
}

const kpiCards = ref<KpiCard[]>([
  {
    title: 'Total Customers',
    value: '84',
    icon: 'mdi-domain',
    color: 'blue',
    trend: 12,
    sparkData: [62, 65, 68, 71, 74, 78, 80, 82, 84],
  },
  {
    title: 'Active Conversations',
    value: '23',
    icon: 'mdi-message-text-outline',
    color: 'teal',
    trend: 8,
    sparkData: [15, 18, 14, 20, 17, 22, 19, 21, 23],
  },
  {
    title: 'NPS Score',
    value: '72',
    icon: 'mdi-emoticon-happy-outline',
    color: 'green',
    trend: 5,
    sparkData: [58, 60, 63, 65, 67, 68, 70, 71, 72],
  },
  {
    title: 'Open Requests',
    value: '18',
    icon: 'mdi-lightbulb-outline',
    color: 'orange',
    trend: -3,
    sparkData: [22, 20, 21, 19, 20, 18, 19, 17, 18],
  },
  {
    title: 'Avg Health',
    value: '68',
    icon: 'mdi-heart-pulse',
    color: 'teal',
    trend: 2,
    sparkData: [60, 62, 63, 64, 65, 66, 67, 67, 68],
  },
  {
    title: 'Active Deals',
    value: '12',
    icon: 'mdi-handshake-outline',
    color: 'blue',
    trend: 15,
    sparkData: [6, 7, 8, 8, 9, 10, 10, 11, 12],
  },
])

function getKpiIconBg(color: string): string {
  const map: Record<string, string> = {
    blue: 'rgba(54, 162, 239, 0.12)',
    teal: 'rgba(125, 226, 209, 0.12)',
    green: 'rgba(125, 226, 209, 0.12)',
    orange: 'rgba(245, 163, 92, 0.12)',
  }
  return map[color] || 'rgba(54, 162, 239, 0.12)'
}

function getKpiIconColor(color: string): string {
  const map: Record<string, string> = {
    blue: '#36A2EF',
    teal: '#7DE2D1',
    green: '#7DE2D1',
    orange: '#F5A35C',
  }
  return map[color] || '#36A2EF'
}

function getSparklineOption(data: number[], color: string) {
  const colorMap: Record<string, string> = {
    blue: '#36A2EF',
    teal: '#7DE2D1',
    green: '#7DE2D1',
    orange: '#F5A35C',
  }
  const lineColor = colorMap[color] || '#36A2EF'

  return {
    grid: { top: 0, right: 0, bottom: 0, left: 0 },
    xAxis: { type: 'category', show: false, data: data.map((_, i) => i) },
    yAxis: { type: 'value', show: false },
    series: [
      {
        type: 'line',
        data,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1.5, color: lineColor },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: lineColor + '30' },
              { offset: 1, color: lineColor + '05' },
            ],
          },
        },
      },
    ],
  }
}

// ---------------------------------------------------------------------------
// Activity Feed (SSE-simulated)
// ---------------------------------------------------------------------------
const activityFeed = ref<ActivityFeedItem[]>([
  {
    id: '1',
    eventType: 'conversation_added',
    entityType: 'conversation',
    entityId: 'conv-1',
    companyId: 'c-1',
    actorName: 'Sarah Chen',
    metadata: {},
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    eventType: 'feedback_submitted',
    entityType: 'feedback',
    entityId: 'fb-1',
    companyId: 'c-2',
    actorName: 'Marcus Rivera',
    metadata: {},
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    eventType: 'health_changed',
    entityType: 'company',
    entityId: 'c-3',
    companyId: 'c-3',
    actorName: 'System',
    metadata: { from: 72, to: 58 },
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    eventType: 'note_created',
    entityType: 'note',
    entityId: 'n-1',
    companyId: 'c-4',
    actorName: 'Emma Johansson',
    metadata: {},
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    eventType: 'quote_starred',
    entityType: 'quote',
    entityId: 'q-1',
    companyId: 'c-5',
    actorName: 'Alex Kim',
    metadata: {},
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: '6',
    eventType: 'deal_updated',
    entityType: 'deal',
    entityId: 'd-1',
    companyId: 'c-6',
    actorName: 'Jordan Lee',
    metadata: {},
    createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
  {
    id: '7',
    eventType: 'conversation_added',
    entityType: 'conversation',
    entityId: 'conv-2',
    companyId: 'c-7',
    actorName: 'Lisa Wang',
    metadata: {},
    createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
  },
  {
    id: '8',
    eventType: 'feedback_submitted',
    entityType: 'feedback',
    entityId: 'fb-2',
    companyId: 'c-8',
    actorName: 'Tom Baker',
    metadata: {},
    createdAt: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
  },
])

function getEventIcon(type: ActivityEventType): string {
  const map: Record<ActivityEventType, string> = {
    conversation_added: 'mdi-message-plus-outline',
    feedback_submitted: 'mdi-comment-alert-outline',
    health_changed: 'mdi-heart-pulse',
    note_created: 'mdi-note-plus-outline',
    quote_starred: 'mdi-star-outline',
    deal_updated: 'mdi-handshake-outline',
  }
  return map[type] || 'mdi-bell-outline'
}

function getEventIconBg(type: ActivityEventType): string {
  const map: Record<ActivityEventType, string> = {
    conversation_added: '#36A2EF',
    feedback_submitted: '#F5A35C',
    health_changed: '#7DE2D1',
    note_created: '#36A2EF',
    quote_starred: '#F5A35C',
    deal_updated: '#7DE2D1',
  }
  return map[type] || '#36A2EF'
}

function getEventColor(type: ActivityEventType): string {
  const map: Record<ActivityEventType, string> = {
    conversation_added: 'teal',
    feedback_submitted: 'amber',
    health_changed: 'pink',
    note_created: 'indigo',
    quote_starred: 'amber',
    deal_updated: 'deep-purple',
  }
  return map[type] || 'grey'
}

function getEventLabel(type: ActivityEventType): string {
  const map: Record<ActivityEventType, string> = {
    conversation_added: 'added a new conversation',
    feedback_submitted: 'submitted feedback',
    health_changed: 'health score changed',
    note_created: 'created a note',
    quote_starred: 'starred a quote',
    deal_updated: 'updated a deal',
  }
  return map[type] || 'performed an action'
}

function formatTimeAgo(dateStr: string): string {
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true })
}

// ---------------------------------------------------------------------------
// SSE simulation -- add a new activity item every 15s
// ---------------------------------------------------------------------------
let sseInterval: ReturnType<typeof setInterval> | null = null
const actorNames = ['Sarah Chen', 'Marcus Rivera', 'Emma Johansson', 'Alex Kim', 'Jordan Lee', 'Lisa Wang']
const eventTypes: ActivityEventType[] = ['conversation_added', 'feedback_submitted', 'health_changed', 'note_created', 'quote_starred', 'deal_updated']

onMounted(() => {
  sseInterval = setInterval(() => {
    const newItem: ActivityFeedItem = {
      id: `sse-${Date.now()}`,
      eventType: eventTypes[Math.floor(Math.random() * eventTypes.length)],
      entityType: 'entity',
      entityId: `e-${Date.now()}`,
      companyId: `c-${Math.floor(Math.random() * 10)}`,
      actorName: actorNames[Math.floor(Math.random() * actorNames.length)],
      metadata: {},
      createdAt: new Date().toISOString(),
    }
    activityFeed.value.unshift(newItem)
    if (activityFeed.value.length > 20) {
      activityFeed.value.pop()
    }
  }, 15000)
})

onUnmounted(() => {
  if (sseInterval) clearInterval(sseInterval)
})

// ---------------------------------------------------------------------------
// Recent Conversations (replaces quotes carousel)
// ---------------------------------------------------------------------------
const quoteIndex = ref(0)

const recentQuotes = ref<ConversationQuote[]>([
  {
    id: 'q-1',
    conversationId: 'conv-1',
    companyId: 'c-1',
    quoteText: 'The AI insights feature is exactly what we were looking for. It saves our CS team at least 5 hours per week on manual analysis.',
    speakerName: 'David Park',
    timestampSeconds: 340,
    sentiment: 'positive',
    topicTags: ['ai', 'insights'],
    isStarred: true,
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: 'q-2',
    conversationId: 'conv-2',
    companyId: 'c-2',
    quoteText: 'We need better export options for the reports. Our CFO wants to pull data directly into their board deck.',
    speakerName: 'Anna Schmidt',
    timestampSeconds: 180,
    sentiment: 'neutral',
    topicTags: ['reports', 'export'],
    isStarred: true,
    createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
  },
  {
    id: 'q-3',
    conversationId: 'conv-3',
    companyId: 'c-3',
    quoteText: 'The transcript analysis caught a churn signal we completely missed. That alone justified the subscription for us.',
    speakerName: 'Michael Torres',
    timestampSeconds: 520,
    sentiment: 'positive',
    topicTags: ['transcripts', 'churn'],
    isStarred: true,
    createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
  },
])

interface RecentConversation {
  id: string
  customerName: string
  date: string
  summary: string
  avatarColor: string
}

const recentConversations = ref<RecentConversation[]>([
  {
    id: 'rc-1',
    customerName: 'David Park',
    date: 'Today',
    summary: 'Discussed AI insights feature adoption and CS team workflow improvements',
    avatarColor: '#36A2EF',
  },
  {
    id: 'rc-2',
    customerName: 'Anna Schmidt',
    date: 'Yesterday',
    summary: 'Requested better export options for board-level reporting',
    avatarColor: '#7DE2D1',
  },
  {
    id: 'rc-3',
    customerName: 'Michael Torres',
    date: 'Feb 23',
    summary: 'Transcript analysis surfaced churn risk signal for renewal discussion',
    avatarColor: '#F5A35C',
  },
  {
    id: 'rc-4',
    customerName: 'Sarah Chen',
    date: 'Feb 22',
    summary: 'Onboarding check-in for new team members, covered integrations setup',
    avatarColor: '#36A2EF',
  },
])

function getSentimentColor(sentiment: string): string {
  switch (sentiment) {
    case 'positive': return 'success'
    case 'negative': return 'error'
    default: return 'grey'
  }
}

// ---------------------------------------------------------------------------
// Conversation Volume Chart
// ---------------------------------------------------------------------------
const volumeChartOption = computed(() => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun',
                'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun',
                'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun',
                'Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  const data = [8, 12, 15, 11, 18, 5, 3, 10, 14, 17, 13, 20, 7, 4, 12, 16, 19, 14, 22, 8, 5, 14, 18, 23, 16, 21, 9, 6]

  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#1d1e24',
      borderColor: 'rgba(255,255,255,0.07)',
      textStyle: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
    },
    grid: { top: 20, right: 16, bottom: 28, left: 40 },
    xAxis: {
      type: 'category',
      data: days,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.07)' } },
      axisLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      axisLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 11 },
    },
    series: [
      {
        type: 'line',
        data,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2, color: '#36A2EF' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(54, 162, 239, 0.25)' },
              { offset: 1, color: 'rgba(54, 162, 239, 0.02)' },
            ],
          },
        },
      },
    ],
  }
})

// ---------------------------------------------------------------------------
// Refresh
// ---------------------------------------------------------------------------
function refreshAll() {
  // In a real app this would refetch all queries
}
</script>

<style lang="scss" scoped>
// ---------------------------------------------------------------------------
// Design Tokens
// ---------------------------------------------------------------------------
$bg: #141519;
$surface: #1d1e24;
$border: rgba(255, 255, 255, 0.07);
$text-primary: rgba(255, 255, 255, 0.92);
$text-secondary: rgba(255, 255, 255, 0.55);
$text-muted: rgba(255, 255, 255, 0.35);
$blue: #36A2EF;
$teal: #7DE2D1;
$orange: #F5A35C;
$radius: 6px;

// ---------------------------------------------------------------------------
// Dashboard Layout
// ---------------------------------------------------------------------------
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0;
}

// ---------------------------------------------------------------------------
// Top Bar
// ---------------------------------------------------------------------------
.dashboard-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.breadcrumb {
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.breadcrumb-muted {
  color: $text-muted;
}

.breadcrumb-sep {
  color: $text-muted;
}

.breadcrumb-current {
  color: $text-primary;
  font-weight: 500;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.topbar-date {
  font-size: 12px;
  color: $text-muted;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 500;
  color: $text-secondary;
  background: $surface;
  border: 1px solid $border;
  border-radius: $radius;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;

  &:hover {
    border-color: rgba(255, 255, 255, 0.15);
    color: $text-primary;
  }
}

// ---------------------------------------------------------------------------
// Section Labels
// ---------------------------------------------------------------------------
.section-label {
  font-size: 12px;
  font-weight: 600;
  color: $text-secondary;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.section-label-sub {
  font-size: 11px;
  font-weight: 400;
  color: $text-muted;
  text-transform: none;
  letter-spacing: 0;
}

// ---------------------------------------------------------------------------
// Card Base
// ---------------------------------------------------------------------------
.card {
  background: $surface;
  border: 1px solid $border;
  border-radius: $radius;
}

// ---------------------------------------------------------------------------
// KPI Row
// ---------------------------------------------------------------------------
.kpi-row {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.kpi-card {
  background: $surface;
  border: 1px solid $border;
  border-radius: $radius;
  padding: 14px;
  transition: border-color 0.2s;

  &:hover {
    border-color: rgba(54, 162, 239, 0.25);
  }
}

.kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.kpi-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.kpi-trend {
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px 6px;
  border-radius: 4px;
}

.trend-up {
  color: $teal;
  background: rgba(125, 226, 209, 0.1);
}

.trend-down {
  color: #f87171;
  background: rgba(248, 113, 113, 0.1);
}

.trend-flat {
  color: $text-muted;
  background: rgba(255, 255, 255, 0.05);
}

.kpi-value {
  font-size: 22px;
  font-weight: 700;
  color: $text-primary;
  line-height: 1;
  margin-bottom: 2px;
}

.kpi-label {
  font-size: 11px;
  color: $text-muted;
  margin-bottom: 6px;
}

.kpi-spark {
  margin: 0 -4px -4px;
}

// ---------------------------------------------------------------------------
// Main Grid (Globe + Right Column)
// ---------------------------------------------------------------------------
.main-grid {
  display: grid;
  grid-template-columns: 5fr 7fr;
  gap: 16px;
}

// ---------------------------------------------------------------------------
// Globe
// ---------------------------------------------------------------------------
.globe-section {
  min-width: 0;
}

.globe-card {
  padding: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.globe-legend {
  display: flex;
  gap: 14px;
  align-self: flex-end;
  margin-bottom: 4px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: $text-muted;
}

.legend-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.dot-healthy { background: $teal; }
.dot-risk { background: $orange; }
.dot-critical { background: #f87171; }

.globe-canvas-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.dashboard-globe {
  width: 100%;
  max-width: 360px;
  height: auto;
  aspect-ratio: 1;
}

// ---------------------------------------------------------------------------
// Right Column
// ---------------------------------------------------------------------------
.right-column {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

// ---------------------------------------------------------------------------
// Activity Feed
// ---------------------------------------------------------------------------
.activity-card {
  overflow: hidden;
}

.activity-list {
  max-height: 400px;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.08);
    border-radius: 4px;
  }
}

.activity-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  font-size: 13px;
  line-height: 1.4;

  &:last-child {
    border-bottom: none;
  }
}

.activity-icon {
  width: 24px;
  height: 24px;
  min-width: 24px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.activity-text {
  flex: 1;
  color: $text-secondary;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.activity-actor {
  color: $text-primary;
  font-weight: 500;
}

.activity-time {
  font-size: 11px;
  color: $text-muted;
  white-space: nowrap;
  flex-shrink: 0;
}

.activity-empty {
  padding: 32px;
  text-align: center;
  font-size: 13px;
  color: $text-muted;
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: $teal;
  animation: pulse-glow 2s infinite;
}

// ---------------------------------------------------------------------------
// Recent Conversations
// ---------------------------------------------------------------------------
.conversations-card {
  padding: 4px 0;
}

.conversation-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);

  &:last-child {
    border-bottom: none;
  }
}

.conv-avatar {
  width: 28px;
  height: 28px;
  min-width: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: white;
  margin-top: 1px;
}

.conv-content {
  flex: 1;
  min-width: 0;
}

.conv-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2px;
}

.conv-name {
  font-size: 13px;
  font-weight: 500;
  color: $text-primary;
}

.conv-date {
  font-size: 11px;
  color: $text-muted;
  flex-shrink: 0;
}

.conv-summary {
  font-size: 12px;
  color: $text-muted;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

// ---------------------------------------------------------------------------
// Chart Card
// ---------------------------------------------------------------------------
.chart-card {
  padding: 16px;
  margin-bottom: 24px;
}

// ---------------------------------------------------------------------------
// Transitions
// ---------------------------------------------------------------------------
.activity-slide-enter-active {
  transition: all 0.3s ease;
}

.activity-slide-leave-active {
  transition: all 0.2s ease;
}

.activity-slide-enter-from {
  opacity: 0;
  transform: translateY(-12px);
}

.activity-slide-leave-to {
  opacity: 0;
  transform: translateX(16px);
}

@keyframes pulse-glow {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

// ---------------------------------------------------------------------------
// Responsive
// ---------------------------------------------------------------------------
@media (max-width: 1200px) {
  .kpi-row {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 960px) {
  .main-grid {
    grid-template-columns: 1fr;
  }

  .kpi-row {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .kpi-row {
    grid-template-columns: 1fr 1fr;
  }

  .dashboard-topbar {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
