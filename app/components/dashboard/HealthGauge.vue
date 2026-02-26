<template>
  <div class="health-gauge" :style="{ width: `${size}px`, height: `${size}px` }">
    <v-chart :option="gaugeOption" autoresize :style="{ width: '100%', height: '100%' }" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { GaugeChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'

use([GaugeChart, CanvasRenderer])

const props = withDefaults(defineProps<{
  score: number
  size?: number
  showLabel?: boolean
}>(), {
  size: 200,
  showLabel: true,
})

const gaugeOption = computed(() => ({
  series: [{
    type: 'gauge',
    startAngle: 200,
    endAngle: -20,
    min: 0,
    max: 100,
    splitNumber: 10,
    itemStyle: { color: scoreColor(props.score) },
    progress: {
      show: true,
      roundCap: true,
      width: 12,
    },
    pointer: { show: false },
    axisLine: {
      roundCap: true,
      lineStyle: { width: 12, color: [[1, 'rgba(255,255,255,0.08)']] },
    },
    axisTick: { show: false },
    splitLine: { show: false },
    axisLabel: { show: false },
    title: {
      show: props.showLabel,
      offsetCenter: [0, '70%'],
      fontSize: 12,
      color: '#999',
    },
    detail: {
      valueAnimation: true,
      offsetCenter: [0, '10%'],
      fontSize: props.size > 150 ? 32 : 20,
      fontWeight: 'bold',
      color: '#fff',
      formatter: '{value}',
    },
    data: [{ value: props.score, name: props.showLabel ? 'Health' : '' }],
  }],
}))

function scoreColor(score: number): string {
  if (score >= 70) return '#4caf50'
  if (score >= 40) return '#ff9800'
  return '#f44336'
}
</script>

<style scoped>
.health-gauge {
  display: inline-flex;
}
</style>
