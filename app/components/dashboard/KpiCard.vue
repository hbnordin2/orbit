<template>
  <v-card class="kpi-card pa-4" variant="flat">
    <div class="d-flex justify-space-between align-start mb-2">
      <div>
        <p class="text-caption text-grey text-uppercase font-weight-medium tracking-wide">
          {{ label }}
        </p>
        <h3 class="text-h4 font-weight-bold mt-1">
          {{ formattedValue }}
        </h3>
      </div>
      <v-avatar :color="iconColor" size="40" variant="tonal">
        <v-icon :icon="icon" size="20" />
      </v-avatar>
    </div>

    <div class="d-flex align-center ga-2 mt-3">
      <v-icon
        :icon="trendDirection === 'up' ? 'mdi-trending-up' : 'mdi-trending-down'"
        :color="trendDirection === 'up' ? 'success' : 'error'"
        size="16"
      />
      <span
        class="text-caption font-weight-medium"
        :class="trendDirection === 'up' ? 'text-success' : 'text-error'"
      >
        {{ trendPercent }}%
      </span>
      <span class="text-caption text-grey">vs last month</span>
    </div>

    <div v-if="sparklineData.length" class="sparkline-container mt-3">
      <v-chart :option="sparklineOption" autoresize style="height: 40px" />
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { GridComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

use([LineChart, GridComponent, CanvasRenderer])

const props = withDefaults(defineProps<{
  label: string
  value: number | string
  icon: string
  iconColor?: string
  prefix?: string
  suffix?: string
  trendPercent?: number
  trendDirection?: 'up' | 'down'
  sparklineData?: number[]
}>(), {
  iconColor: 'primary',
  prefix: '',
  suffix: '',
  trendPercent: 0,
  trendDirection: 'up',
  sparklineData: () => [],
})

const formattedValue = computed(() => {
  const val = typeof props.value === 'number'
    ? props.value.toLocaleString()
    : props.value
  return `${props.prefix}${val}${props.suffix}`
})

const sparklineOption = computed(() => ({
  grid: { top: 0, right: 0, bottom: 0, left: 0 },
  xAxis: { type: 'category', show: false, data: props.sparklineData.map((_, i) => i) },
  yAxis: { type: 'value', show: false },
  series: [{
    type: 'line',
    data: props.sparklineData,
    smooth: true,
    showSymbol: false,
    lineStyle: { width: 2, color: props.trendDirection === 'up' ? '#4caf50' : '#f44336' },
    areaStyle: {
      color: {
        type: 'linear',
        x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: props.trendDirection === 'up' ? 'rgba(76,175,80,0.3)' : 'rgba(244,67,54,0.3)' },
          { offset: 1, color: 'rgba(0,0,0,0)' },
        ],
      },
    },
  }],
}))
</script>

<style scoped lang="scss">
.kpi-card {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.12);
    transform: translateY(-2px);
  }
}

.tracking-wide {
  letter-spacing: 0.05em;
}
</style>
