<template>
  <div class="globe-wrapper" ref="containerRef">
    <canvas
      ref="canvasRef"
      class="globe-canvas"
      :width="canvasSize"
      :height="canvasSize"
    />
    <div v-if="hoveredCompany" class="globe-tooltip" :style="tooltipStyle">
      <v-card class="pa-3" variant="elevated" elevation="8" density="compact">
        <div class="d-flex align-center ga-2">
          <v-avatar size="24" :image="hoveredCompany.logoUrl" />
          <div>
            <div class="text-subtitle-2">{{ hoveredCompany.name }}</div>
            <div class="text-caption text-grey">{{ hoveredCompany.city }}, {{ hoveredCompany.country }}</div>
          </div>
          <v-chip
            :color="healthColor(hoveredCompany.healthScore)"
            size="x-small"
            class="ml-2"
          >
            {{ hoveredCompany.healthScore }}
          </v-chip>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import type { Company } from '~/types'

const props = withDefaults(defineProps<{
  companies?: Company[]
  size?: number
  autoRotate?: boolean
}>(), {
  companies: () => [],
  size: 600,
  autoRotate: true,
})

const canvasRef = ref<HTMLCanvasElement>()
const containerRef = ref<HTMLDivElement>()
const hoveredCompany = ref<Company | null>(null)
const tooltipStyle = ref({ top: '0px', left: '0px' })
const canvasSize = computed(() => props.size)
let globeInstance: any = null

function healthColor(score: number): string {
  if (score >= 70) return 'success'
  if (score >= 40) return 'warning'
  return 'error'
}

onMounted(async () => {
  if (!canvasRef.value) return

  const createGlobe = (await import('cobe')).default

  let phi = 0
  let theta = 0.3

  const markers = props.companies.map((c) => ({
    location: [c.latitude, c.longitude] as [number, number],
    size: Math.max(0.03, (c.healthScore / 100) * 0.08),
  }))

  globeInstance = createGlobe(canvasRef.value, {
    devicePixelRatio: 2,
    width: props.size * 2,
    height: props.size * 2,
    phi: 0,
    theta: 0.3,
    dark: 1,
    diffuse: 1.2,
    mapSamples: 16000,
    mapBrightness: 6,
    baseColor: [0.3, 0.3, 0.4],
    markerColor: [0.392, 0.4, 0.945],
    glowColor: [0.15, 0.15, 0.25],
    markers,
    onRender: (state: any) => {
      if (props.autoRotate) {
        state.phi = phi
        phi += 0.003
      }
      state.theta = theta
    },
  })
})

onUnmounted(() => {
  if (globeInstance) {
    globeInstance.destroy()
  }
})
</script>

<style scoped lang="scss">
.globe-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.globe-canvas {
  max-width: 100%;
  height: auto;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }
}

.globe-tooltip {
  position: absolute;
  pointer-events: none;
  z-index: 10;
  transform: translate(-50%, -100%);
}
</style>
