<template>
  <div class="reports-page">
    <!-- ===================================================================== -->
    <!-- Page Header -->
    <!-- ===================================================================== -->
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap ga-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Reports</h1>
        <p class="text-body-2 text-medium-emphasis">
          Analytics and trends for {{ dateRangeLabel }}
        </p>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- Date Range Picker -->
    <!-- ===================================================================== -->
    <v-card class="date-picker-card pa-5 mb-6" rounded="xl" variant="outlined">
      <v-row align="center">
        <v-col cols="12" sm="4" md="3">
          <v-text-field
            v-model="dateFrom"
            label="From"
            type="date"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="4" md="3">
          <v-text-field
            v-model="dateTo"
            label="To"
            type="date"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="4" md="2">
          <v-btn color="primary" variant="tonal" block @click="applyDateRange">
            Apply
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <!-- ===================================================================== -->
    <!-- Chart Grid (2x3) -->
    <!-- ===================================================================== -->
    <v-row>
      <!-- 1. Customer Health Trends (Line Chart) -->
      <v-col cols="12" md="6">
        <v-card class="chart-card pa-5" rounded="xl" variant="outlined">
          <div class="d-flex align-center justify-space-between mb-4">
            <h2 class="text-h6 font-weight-bold">Customer Health Trends</h2>
            <v-btn variant="tonal" size="small" color="grey" prepend-icon="mdi-download">
              Export
            </v-btn>
          </div>
          <VChart
            :option="healthTrendsOption"
            :autoresize="true"
            style="height: 280px; width: 100%"
          />
        </v-card>
      </v-col>

      <!-- 2. NPS Over Time (Area Chart) -->
      <v-col cols="12" md="6">
        <v-card class="chart-card pa-5" rounded="xl" variant="outlined">
          <div class="d-flex align-center justify-space-between mb-4">
            <h2 class="text-h6 font-weight-bold">NPS Over Time</h2>
            <v-btn variant="tonal" size="small" color="grey" prepend-icon="mdi-download">
              Export
            </v-btn>
          </div>
          <VChart
            :option="npsOption"
            :autoresize="true"
            style="height: 280px; width: 100%"
          />
        </v-card>
      </v-col>

      <!-- 3. Feature Request Volume (Bar Chart) -->
      <v-col cols="12" md="6">
        <v-card class="chart-card pa-5" rounded="xl" variant="outlined">
          <div class="d-flex align-center justify-space-between mb-4">
            <h2 class="text-h6 font-weight-bold">Feature Request Volume</h2>
            <v-btn variant="tonal" size="small" color="grey" prepend-icon="mdi-download">
              Export
            </v-btn>
          </div>
          <VChart
            :option="featureRequestOption"
            :autoresize="true"
            style="height: 280px; width: 100%"
          />
        </v-card>
      </v-col>

      <!-- 4. Conversation Heatmap -->
      <v-col cols="12" md="6">
        <v-card class="chart-card pa-5" rounded="xl" variant="outlined">
          <div class="d-flex align-center justify-space-between mb-4">
            <h2 class="text-h6 font-weight-bold">Conversation Heatmap</h2>
            <v-btn variant="tonal" size="small" color="grey" prepend-icon="mdi-download">
              Export
            </v-btn>
          </div>
          <VChart
            :option="heatmapOption"
            :autoresize="true"
            style="height: 280px; width: 100%"
          />
        </v-card>
      </v-col>

      <!-- 5. Customer Growth (Stacked Area) -->
      <v-col cols="12" md="6">
        <v-card class="chart-card pa-5" rounded="xl" variant="outlined">
          <div class="d-flex align-center justify-space-between mb-4">
            <h2 class="text-h6 font-weight-bold">Customer Growth</h2>
            <v-btn variant="tonal" size="small" color="grey" prepend-icon="mdi-download">
              Export
            </v-btn>
          </div>
          <VChart
            :option="customerGrowthOption"
            :autoresize="true"
            style="height: 280px; width: 100%"
          />
        </v-card>
      </v-col>

      <!-- 6. Regional Distribution (Donut) -->
      <v-col cols="12" md="6">
        <v-card class="chart-card pa-5" rounded="xl" variant="outlined">
          <div class="d-flex align-center justify-space-between mb-4">
            <h2 class="text-h6 font-weight-bold">Regional Distribution</h2>
            <v-btn variant="tonal" size="small" color="grey" prepend-icon="mdi-download">
              Export
            </v-btn>
          </div>
          <VChart
            :option="regionalOption"
            :autoresize="true"
            style="height: 280px; width: 100%"
          />
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { LineChart, BarChart, HeatmapChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  VisualMapComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

use([
  LineChart,
  BarChart,
  HeatmapChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  VisualMapComponent,
  CanvasRenderer,
])

definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'Reports',
})

// ---------------------------------------------------------------------------
// Date range
// ---------------------------------------------------------------------------
const dateFrom = ref('2025-09-01')
const dateTo = ref('2026-02-25')
const dateRangeLabel = ref('Sep 2025 - Feb 2026')

function applyDateRange() {
  if (dateFrom.value && dateTo.value) {
    const from = new Date(dateFrom.value)
    const to = new Date(dateTo.value)
    const opts: Intl.DateTimeFormatOptions = { month: 'short', year: 'numeric' }
    dateRangeLabel.value = `${from.toLocaleDateString('en-US', opts)} - ${to.toLocaleDateString('en-US', opts)}`
  }
}

// ---------------------------------------------------------------------------
// Shared axis styling
// ---------------------------------------------------------------------------
const axisLineStyle = { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
const axisLabelStyle = { color: 'rgba(255,255,255,0.5)' }
const splitLineStyle = { lineStyle: { color: 'rgba(255,255,255,0.05)' } }

const months = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb']

// ---------------------------------------------------------------------------
// 1. Customer Health Trends (Line Chart)
// ---------------------------------------------------------------------------
const healthTrendsOption = {
  tooltip: { trigger: 'axis' },
  legend: {
    data: ['Enterprise', 'Pro', 'Starter'],
    textStyle: { color: 'rgba(255,255,255,0.6)' },
    top: 0,
  },
  grid: { top: 35, right: 20, bottom: 30, left: 45 },
  xAxis: {
    type: 'category',
    data: months,
    axisLine: axisLineStyle,
    axisLabel: axisLabelStyle,
  },
  yAxis: {
    type: 'value',
    min: 30,
    max: 100,
    axisLine: { show: false },
    splitLine: splitLineStyle,
    axisLabel: axisLabelStyle,
  },
  series: [
    {
      name: 'Enterprise',
      type: 'line',
      data: [82, 84, 85, 87, 88, 90],
      smooth: true,
      lineStyle: { width: 3, color: '#36A2EF' },
      itemStyle: { color: '#36A2EF' },
      symbol: 'circle',
      symbolSize: 6,
    },
    {
      name: 'Pro',
      type: 'line',
      data: [65, 68, 64, 70, 72, 74],
      smooth: true,
      lineStyle: { width: 3, color: '#2dd4bf' },
      itemStyle: { color: '#2dd4bf' },
      symbol: 'circle',
      symbolSize: 6,
    },
    {
      name: 'Starter',
      type: 'line',
      data: [52, 50, 55, 53, 58, 60],
      smooth: true,
      lineStyle: { width: 3, color: '#fbbf24' },
      itemStyle: { color: '#fbbf24' },
      symbol: 'circle',
      symbolSize: 6,
    },
  ],
}

// ---------------------------------------------------------------------------
// 2. NPS Over Time (Area Chart with Gradient)
// ---------------------------------------------------------------------------
const npsOption = {
  tooltip: { trigger: 'axis' },
  grid: { top: 15, right: 20, bottom: 30, left: 45 },
  xAxis: {
    type: 'category',
    data: months,
    axisLine: axisLineStyle,
    axisLabel: axisLabelStyle,
  },
  yAxis: {
    type: 'value',
    min: 40,
    max: 90,
    axisLine: { show: false },
    splitLine: splitLineStyle,
    axisLabel: axisLabelStyle,
  },
  series: [
    {
      name: 'NPS',
      type: 'line',
      data: [58, 62, 65, 67, 70, 72],
      smooth: true,
      lineStyle: { width: 3, color: '#4ade80' },
      itemStyle: { color: '#4ade80' },
      symbol: 'circle',
      symbolSize: 6,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(74, 222, 128, 0.35)' },
            { offset: 1, color: 'rgba(74, 222, 128, 0.02)' },
          ],
        },
      },
    },
  ],
}

// ---------------------------------------------------------------------------
// 3. Feature Request Volume (Bar Chart)
// ---------------------------------------------------------------------------
const featureRequestOption = {
  tooltip: { trigger: 'axis' },
  grid: { top: 15, right: 20, bottom: 30, left: 45 },
  xAxis: {
    type: 'category',
    data: months,
    axisLine: axisLineStyle,
    axisLabel: axisLabelStyle,
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    splitLine: splitLineStyle,
    axisLabel: axisLabelStyle,
  },
  series: [
    {
      name: 'Requests',
      type: 'bar',
      data: [8, 12, 15, 11, 18, 22],
      itemStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#7DE2D1' },
            { offset: 1, color: '#2B7CC9' },
          ],
        },
        borderRadius: [4, 4, 0, 0],
      },
      barWidth: '45%',
    },
  ],
}

// ---------------------------------------------------------------------------
// 4. Conversation Heatmap (7 days x 24 hours)
// ---------------------------------------------------------------------------
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)

function generateHeatmapData(): [number, number, number][] {
  const data: [number, number, number][] = []
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      let value = 0
      // Business hours have more activity
      if (hour >= 9 && hour <= 17 && day < 5) {
        value = Math.floor(Math.random() * 8) + 4
      } else if (hour >= 7 && hour <= 20 && day < 5) {
        value = Math.floor(Math.random() * 5) + 1
      } else if (day >= 5) {
        value = Math.floor(Math.random() * 2)
      } else {
        value = Math.floor(Math.random() * 2)
      }
      data.push([hour, day, value])
    }
  }
  return data
}

const heatmapData = generateHeatmapData()

const heatmapOption = {
  tooltip: {
    position: 'top',
    formatter: (params: { value: number[] }) => {
      return `${days[params.value[1]]} ${hours[params.value[0]]}: ${params.value[2]} conversations`
    },
  },
  grid: { top: 10, right: 10, bottom: 40, left: 60 },
  xAxis: {
    type: 'category',
    data: hours.filter((_, i) => i % 3 === 0),
    splitArea: { show: false },
    axisLine: axisLineStyle,
    axisLabel: { ...axisLabelStyle, interval: 0, fontSize: 10 },
  },
  yAxis: {
    type: 'category',
    data: days,
    splitArea: { show: false },
    axisLine: axisLineStyle,
    axisLabel: axisLabelStyle,
  },
  visualMap: {
    min: 0,
    max: 12,
    show: false,
    inRange: {
      color: [
        'rgba(54, 162, 239, 0.05)',
        'rgba(54, 162, 239, 0.15)',
        'rgba(54, 162, 239, 0.3)',
        'rgba(54, 162, 239, 0.5)',
        'rgba(54, 162, 239, 0.7)',
        'rgba(54, 162, 239, 0.9)',
      ],
    },
  },
  series: [
    {
      name: 'Conversations',
      type: 'heatmap',
      data: heatmapData,
      emphasis: {
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1,
        },
      },
      itemStyle: {
        borderRadius: 3,
      },
    },
  ],
}

// ---------------------------------------------------------------------------
// 5. Customer Growth (Stacked Area)
// ---------------------------------------------------------------------------
const customerGrowthOption = {
  tooltip: { trigger: 'axis' },
  legend: {
    data: ['Active', 'Prospect', 'Churned'],
    textStyle: { color: 'rgba(255,255,255,0.6)' },
    top: 0,
  },
  grid: { top: 35, right: 20, bottom: 30, left: 45 },
  xAxis: {
    type: 'category',
    data: months,
    axisLine: axisLineStyle,
    axisLabel: axisLabelStyle,
    boundaryGap: false,
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    splitLine: splitLineStyle,
    axisLabel: axisLabelStyle,
  },
  series: [
    {
      name: 'Active',
      type: 'line',
      stack: 'Total',
      data: [62, 65, 68, 72, 78, 84],
      smooth: true,
      lineStyle: { width: 0 },
      showSymbol: false,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(74, 222, 128, 0.6)' },
            { offset: 1, color: 'rgba(74, 222, 128, 0.1)' },
          ],
        },
      },
      itemStyle: { color: '#4ade80' },
    },
    {
      name: 'Prospect',
      type: 'line',
      stack: 'Total',
      data: [8, 10, 12, 9, 14, 11],
      smooth: true,
      lineStyle: { width: 0 },
      showSymbol: false,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(54, 162, 239, 0.6)' },
            { offset: 1, color: 'rgba(54, 162, 239, 0.1)' },
          ],
        },
      },
      itemStyle: { color: '#36A2EF' },
    },
    {
      name: 'Churned',
      type: 'line',
      stack: 'Total',
      data: [3, 2, 4, 3, 2, 1],
      smooth: true,
      lineStyle: { width: 0 },
      showSymbol: false,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(239, 68, 68, 0.6)' },
            { offset: 1, color: 'rgba(239, 68, 68, 0.1)' },
          ],
        },
      },
      itemStyle: { color: '#ef4444' },
    },
  ],
}

// ---------------------------------------------------------------------------
// 6. Regional Distribution (Donut)
// ---------------------------------------------------------------------------
const regionalOption = {
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} customers ({d}%)',
  },
  legend: {
    type: 'scroll',
    orient: 'vertical',
    right: 10,
    top: 20,
    bottom: 20,
    textStyle: { color: 'rgba(255,255,255,0.6)', fontSize: 11 },
  },
  series: [
    {
      name: 'Region',
      type: 'pie',
      radius: ['45%', '75%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 13, fontWeight: 'bold' },
      },
      data: [
        { value: 28, name: 'United States', itemStyle: { color: '#36A2EF' } },
        { value: 16, name: 'United Kingdom', itemStyle: { color: '#2dd4bf' } },
        { value: 12, name: 'Germany', itemStyle: { color: '#fbbf24' } },
        { value: 10, name: 'Japan', itemStyle: { color: '#f472b6' } },
        { value: 8, name: 'India', itemStyle: { color: '#4ade80' } },
        { value: 6, name: 'France', itemStyle: { color: '#7DE2D1' } },
        { value: 5, name: 'Australia', itemStyle: { color: '#fb923c' } },
        { value: 4, name: 'Singapore', itemStyle: { color: '#38bdf8' } },
      ],
    },
  ],
}
</script>

<style lang="scss" scoped>
.reports-page {
  max-width: 1400px;
  margin: 0 auto;
}

.date-picker-card {
  background: rgba(255, 255, 255, 0.02) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
}

.chart-card {
  background: rgba(255, 255, 255, 0.02) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
  min-height: 100px;
}
</style>
