<template>
  <div class="features-page">
    <!-- Header -->
    <div class="page-header">
      <div class="d-flex align-center ga-3">
        <h6 class="page-title">Features</h6>
        <span class="count-badge">{{ features.length }}</span>
        <span class="mention-stat">{{ totalMentions }} mentions</span>
      </div>
      <v-btn class="add-btn" size="small" prepend-icon="mdi-plus">
        Add Feature
      </v-btn>
    </div>

    <!-- Charts Row -->
    <v-row class="mb-4" dense>
      <!-- Priority Matrix Scatter -->
      <v-col cols="12" md="8">
        <div class="chart-container">
          <div class="chart-header">
            <span class="chart-title">Priority Matrix</span>
            <span class="chart-subtitle">Impact vs Effort -- bubble size = mention count</span>
          </div>
          <v-chart
            :option="scatterOption"
            :autoresize="true"
            style="height: 340px; width: 100%"
          />
        </div>
      </v-col>

      <!-- Status Donut -->
      <v-col cols="12" md="4">
        <div class="chart-container" style="height: 100%">
          <span class="chart-title">Status Breakdown</span>
          <v-chart
            :option="donutOption"
            :autoresize="true"
            style="height: 220px; width: 100%"
          />
          <div class="status-legend">
            <div
              v-for="item in statusCounts"
              :key="item.status"
              class="legend-row"
            >
              <div class="d-flex align-center ga-2">
                <span class="status-dot" :style="{ background: item.color }" />
                <span class="legend-label">{{ item.label }}</span>
              </div>
              <span class="legend-count">{{ item.count }}</span>
            </div>
          </div>
        </div>
      </v-col>
    </v-row>

    <!-- Trend Chart -->
    <div class="chart-container mb-4">
      <span class="chart-title">Feature Request Volume (Last 6 Months)</span>
      <v-chart
        :option="trendOption"
        :autoresize="true"
        style="height: 200px; width: 100%; margin-top: 12px"
      />
    </div>

    <!-- Feature Table -->
    <div class="table-container">
      <div class="table-header">
        <span class="table-title">All Features</span>
        <v-text-field
          v-model="tableSearch"
          placeholder="Search features..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          class="table-search"
        />
      </div>

      <v-data-table
        :headers="tableHeaders"
        :items="filteredFeatures"
        :search="tableSearch"
        :items-per-page="10"
        class="features-table"
        density="compact"
      >
        <template #item.name="{ item }">
          <div class="py-1">
            <span class="feat-name">{{ item.name }}</span>
            <div class="feat-desc">{{ item.description }}</div>
          </div>
        </template>

        <template #item.status="{ item }">
          <span class="status-chip" :style="getStatusChipStyle(item.status)">
            {{ formatStatus(item.status) }}
          </span>
        </template>

        <template #item.priority="{ item }">
          <span class="priority-chip" :style="getPriorityChipStyle(item.priority)">
            {{ item.priority }}
          </span>
        </template>

        <template #item.mentionCount="{ item }">
          <span class="mention-cell">{{ item.mentionCount }}</span>
        </template>

        <template #item.impactScore="{ item }">
          <div class="bar-cell">
            <div class="thin-bar">
              <div class="thin-bar-fill" :style="{ width: (item.impactScore * 10) + '%', background: '#7DE2D1' }" />
            </div>
            <span class="bar-value">{{ item.impactScore }}</span>
          </div>
        </template>

        <template #item.effortScore="{ item }">
          <div class="bar-cell">
            <div class="thin-bar">
              <div class="thin-bar-fill" :style="{ width: (item.effortScore * 10) + '%', background: '#F5A35C' }" />
            </div>
            <span class="bar-value">{{ item.effortScore }}</span>
          </div>
        </template>

        <template #item.targetQuarter="{ item }">
          <span v-if="item.targetQuarter" class="target-chip">{{ item.targetQuarter }}</span>
          <span v-else class="tbd-text">TBD</span>
        </template>
      </v-data-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { ScatterChart, PieChart, BarChart, LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { FeatureRequest } from '~/types'

use([ScatterChart, PieChart, BarChart, LineChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'Features',
})

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------
const features = ref<FeatureRequest[]>([
  { id: 'feat-1', name: 'Salesforce CRM Connector', description: 'Bidirectional sync with Salesforce for opportunities and contacts', status: 'planned', priority: 'P1', impactScore: 9, effortScore: 7, mentionCount: 15, firstRequestedAt: '2024-10-01', targetQuarter: 'Q2 2025', createdAt: '2024-10-01', updatedAt: '2025-02-08' },
  { id: 'feat-2', name: 'SSO / SAML Support', description: 'Enterprise single sign-on with Okta, Azure AD, and Google Workspace', status: 'in_progress', priority: 'P0', impactScore: 8, effortScore: 6, mentionCount: 18, firstRequestedAt: '2024-09-15', targetQuarter: 'Q1 2025', createdAt: '2024-09-15', updatedAt: '2025-02-20' },
  { id: 'feat-3', name: 'Report Export (CSV/PDF)', description: 'Export dashboard reports with custom date ranges and filters', status: 'planned', priority: 'P1', impactScore: 7, effortScore: 4, mentionCount: 12, firstRequestedAt: '2024-11-01', targetQuarter: 'Q2 2025', createdAt: '2024-11-01', updatedAt: '2025-02-10' },
  { id: 'feat-4', name: 'Mobile App (iOS/Android)', description: 'Native mobile app for customer data access and notifications', status: 'proposed', priority: 'P3', impactScore: 6, effortScore: 9, mentionCount: 4, firstRequestedAt: '2025-01-10', targetQuarter: null, createdAt: '2025-01-10', updatedAt: '2025-02-18' },
  { id: 'feat-5', name: 'Slack Real-time Notifications', description: 'Push notifications to Slack channels for key events', status: 'under_review', priority: 'P2', impactScore: 6, effortScore: 3, mentionCount: 8, firstRequestedAt: '2024-12-01', targetQuarter: null, createdAt: '2024-12-01', updatedAt: '2025-02-12' },
  { id: 'feat-6', name: 'Custom Dashboard Widgets', description: 'User-configurable KPI cards and chart widgets', status: 'proposed', priority: 'P2', impactScore: 5, effortScore: 6, mentionCount: 6, firstRequestedAt: '2025-02-01', targetQuarter: null, createdAt: '2025-02-01', updatedAt: '2025-02-15' },
  { id: 'feat-7', name: 'French Localization', description: 'Full UI, emails, and report translations to French', status: 'in_progress', priority: 'P1', impactScore: 4, effortScore: 5, mentionCount: 5, firstRequestedAt: '2025-01-01', targetQuarter: 'Q1 2025', createdAt: '2025-01-01', updatedAt: '2025-02-18' },
  { id: 'feat-8', name: 'Health Score Transparency', description: 'Show breakdown of health score factors and weights', status: 'under_review', priority: 'P2', impactScore: 7, effortScore: 4, mentionCount: 9, firstRequestedAt: '2024-12-15', targetQuarter: null, createdAt: '2024-12-15', updatedAt: '2025-02-14' },
  { id: 'feat-9', name: 'Bulk CSV Import', description: 'Import customer data, contacts, and notes from CSV', status: 'shipped', priority: 'P2', impactScore: 5, effortScore: 3, mentionCount: 7, firstRequestedAt: '2024-08-01', targetQuarter: 'Q4 2024', createdAt: '2024-08-01', updatedAt: '2025-01-30' },
  { id: 'feat-10', name: 'AI Auto-tagging for Transcripts', description: 'Automatically tag transcripts with topics and entities from CRM', status: 'under_review', priority: 'P1', impactScore: 8, effortScore: 5, mentionCount: 11, firstRequestedAt: '2025-01-15', targetQuarter: null, createdAt: '2025-01-15', updatedAt: '2025-02-16' },
])

const tableSearch = ref('')

const filteredFeatures = computed(() => features.value)

const totalMentions = computed(() => features.value.reduce((sum, f) => sum + f.mentionCount, 0))

// ---------------------------------------------------------------------------
// Feature -> companies mapping
// ---------------------------------------------------------------------------
const featureCompanies: Record<string, string[]> = {
  'feat-1': ['TokyoAI', 'Acme Corp', 'NYC Systems', 'BritTech Ltd'],
  'feat-2': ['Acme Corp', 'NYC Systems', 'TokyoAI', 'BritTech Ltd', 'DubaiCloud'],
  'feat-3': ['Acme Corp', 'NYC Systems', 'TokyoAI'],
  'feat-4': ['ParisData', 'AussieDev'],
  'feat-5': ['BritTech Ltd', 'DubaiCloud'],
  'feat-6': ['NYC Systems'],
  'feat-7': ['ParisData'],
  'feat-8': ['SGFinance', 'BerlinOps', 'AussieDev'],
  'feat-9': ['DubaiCloud', 'MumbaiTech'],
  'feat-10': ['TokyoAI', 'Acme Corp'],
}

function getFeatureCompanies(featureId: string): string[] {
  return featureCompanies[featureId] || []
}

// ---------------------------------------------------------------------------
// Table headers
// ---------------------------------------------------------------------------
const tableHeaders = [
  { title: 'Feature', key: 'name', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Priority', key: 'priority', sortable: true },
  { title: 'Mentions', key: 'mentionCount', sortable: true },
  { title: 'Impact', key: 'impactScore', sortable: true },
  { title: 'Effort', key: 'effortScore', sortable: true },
  { title: 'Target', key: 'targetQuarter', sortable: true },
]

// ---------------------------------------------------------------------------
// Scatter Chart -- Priority Matrix
// ---------------------------------------------------------------------------
const statusColorMap: Record<string, string> = {
  proposed: '#9ca3af',
  under_review: '#F5A35C',
  planned: '#36A2EF',
  in_progress: '#7DE2D1',
  shipped: '#7DCEA0',
  declined: '#F66D6D',
}

const scatterOption = computed(() => {
  const data = features.value.map((f) => ({
    value: [f.effortScore, f.impactScore, f.mentionCount],
    name: f.name,
    itemStyle: { color: statusColorMap[f.status] || '#9ca3af' },
  }))

  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#1d1e24',
      borderColor: 'rgba(255,255,255,0.1)',
      textStyle: { color: '#dfe1e6', fontSize: 12 },
      formatter: (params: { name: string; value: number[] }) => {
        return `<b>${params.name}</b><br/>Effort: ${params.value[0]}<br/>Impact: ${params.value[1]}<br/>Mentions: ${params.value[2]}`
      },
    },
    grid: { top: 16, right: 16, bottom: 36, left: 44 },
    xAxis: {
      name: 'Effort',
      nameLocation: 'center',
      nameGap: 24,
      nameTextStyle: { color: 'rgba(255,255,255,0.4)', fontSize: 11 },
      min: 0,
      max: 10,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11 },
      axisTick: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
    },
    yAxis: {
      name: 'Impact',
      nameLocation: 'center',
      nameGap: 30,
      nameTextStyle: { color: 'rgba(255,255,255,0.4)', fontSize: 11 },
      min: 0,
      max: 10,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11 },
      axisTick: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
    },
    series: [
      {
        type: 'scatter',
        data,
        symbolSize: (val: number[]) => Math.max(val[2] * 3.5, 14),
        emphasis: {
          focus: 'self',
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
        },
      },
    ],
  }
})

// ---------------------------------------------------------------------------
// Status Donut
// ---------------------------------------------------------------------------
const statusCounts = computed(() => {
  const counts: Record<string, number> = {}
  features.value.forEach((f) => {
    counts[f.status] = (counts[f.status] || 0) + 1
  })

  const statusLabels: Record<string, string> = {
    proposed: 'Proposed',
    under_review: 'Under Review',
    planned: 'Planned',
    in_progress: 'In Progress',
    shipped: 'Shipped',
    declined: 'Declined',
  }

  return Object.entries(counts).map(([status, count]) => ({
    status,
    label: statusLabels[status] || status,
    count,
    color: statusColorMap[status] || '#9ca3af',
  }))
})

const donutOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    backgroundColor: '#1d1e24',
    borderColor: 'rgba(255,255,255,0.1)',
    textStyle: { color: '#dfe1e6', fontSize: 12 },
  },
  series: [
    {
      type: 'pie',
      radius: ['50%', '75%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: false,
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 12, fontWeight: 'bold', color: '#dfe1e6' },
      },
      data: statusCounts.value.map((s) => ({
        value: s.count,
        name: s.label,
        itemStyle: { color: s.color },
      })),
    },
  ],
}))

// ---------------------------------------------------------------------------
// Trend Chart
// ---------------------------------------------------------------------------
const trendOption = {
  tooltip: {
    trigger: 'axis',
    backgroundColor: '#1d1e24',
    borderColor: 'rgba(255,255,255,0.1)',
    textStyle: { color: '#dfe1e6', fontSize: 12 },
  },
  grid: { top: 8, right: 16, bottom: 28, left: 36 },
  xAxis: {
    type: 'category',
    data: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
    axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
    axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11 },
    axisTick: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
    axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11 },
  },
  series: [
    {
      type: 'line',
      data: [8, 12, 15, 11, 18, 22],
      smooth: true,
      lineStyle: { color: '#36A2EF', width: 2 },
      itemStyle: { color: '#36A2EF' },
      showSymbol: false,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(54,162,239,0.2)' },
            { offset: 1, color: 'rgba(54,162,239,0.02)' },
          ],
        },
      },
    },
  ],
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatStatus(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function getStatusChipStyle(status: string): Record<string, string> {
  const color = statusColorMap[status] || '#9ca3af'
  return {
    color,
    background: `${color}18`,
    border: `1px solid ${color}30`,
  }
}

function getPriorityChipStyle(priority: string): Record<string, string> {
  const colors: Record<string, string> = {
    P0: '#F66D6D',
    P1: '#F5A35C',
    P2: '#36A2EF',
    P3: '#9ca3af',
  }
  const color = colors[priority] || '#9ca3af'
  return {
    color: '#fff',
    background: color,
  }
}
</script>

<style lang="scss" scoped>
.features-page {
  max-width: 1400px;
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

.mention-stat {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.35);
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

/* ── Chart Containers ── */
.chart-container {
  background: #1d1e24;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 6px;
  padding: 16px;
}

.chart-header {
  margin-bottom: 8px;
}

.chart-title {
  font-size: 13px;
  font-weight: 600;
  color: #dfe1e6;
  display: block;
}

.chart-subtitle {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.35);
  display: block;
  margin-top: 2px;
}

/* ── Status Legend ── */
.status-legend {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 12px;
}

.legend-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.legend-count {
  font-size: 12px;
  font-weight: 500;
  color: #dfe1e6;
  font-variant-numeric: tabular-nums;
}

/* ── Feature Table ── */
.table-container {
  background: #1d1e24;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 6px;
  overflow: hidden;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.table-title {
  font-size: 13px;
  font-weight: 600;
  color: #dfe1e6;
}

.table-search {
  max-width: 240px;

  :deep(.v-field) {
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.07);
    border-radius: 6px;
    font-size: 12px;
    min-height: 32px;
    color: #dfe1e6;
  }

  :deep(.v-field__outline) {
    display: none;
  }

  :deep(.v-field--focused) {
    border-color: #36A2EF;
  }

  :deep(input::placeholder) {
    color: rgba(255, 255, 255, 0.3);
  }

  :deep(.v-icon) {
    color: rgba(255, 255, 255, 0.3);
    font-size: 15px;
  }
}

.features-table {
  background: transparent !important;

  :deep(th) {
    background: rgba(255, 255, 255, 0.03) !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    color: rgba(255, 255, 255, 0.5) !important;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    white-space: nowrap;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
  }

  :deep(td) {
    font-size: 13px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04) !important;
  }

  :deep(tr:hover td) {
    background: rgba(255, 255, 255, 0.02) !important;
  }
}

.feat-name {
  font-size: 13px;
  font-weight: 500;
  color: #dfe1e6;
}

.feat-desc {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.35);
  max-width: 280px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 1px;
}

.status-chip {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
}

.priority-chip {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 3px;
  white-space: nowrap;
}

.mention-cell {
  font-size: 13px;
  color: #dfe1e6;
  font-variant-numeric: tabular-nums;
}

.bar-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.thin-bar {
  width: 52px;
  height: 4px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 2px;
  overflow: hidden;
}

.thin-bar-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s ease;
}

.bar-value {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
  font-variant-numeric: tabular-nums;
  min-width: 12px;
}

.target-chip {
  font-size: 11px;
  color: #36A2EF;
  background: rgba(54, 162, 239, 0.1);
  border: 1px solid rgba(54, 162, 239, 0.2);
  padding: 2px 7px;
  border-radius: 3px;
  white-space: nowrap;
}

.tbd-text {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.25);
}
</style>
