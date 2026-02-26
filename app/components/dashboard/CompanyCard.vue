<template>
  <v-card
    class="company-card"
    variant="flat"
    :to="`/dashboard/customers/${company.id}`"
    hover
  >
    <v-card-text class="pa-4">
      <div class="d-flex align-start justify-space-between mb-3">
        <div class="d-flex align-center ga-3">
          <v-avatar size="48" rounded="lg" :image="company.logoUrl">
            <span v-if="!company.logoUrl" class="text-h6">
              {{ company.name.charAt(0) }}
            </span>
          </v-avatar>
          <div>
            <h4 class="text-subtitle-1 font-weight-bold">{{ company.name }}</h4>
            <p class="text-caption text-grey">{{ company.domain }}</p>
          </div>
        </div>
        <v-chip
          :color="statusColor"
          size="x-small"
          variant="tonal"
        >
          {{ company.status }}
        </v-chip>
      </div>

      <div class="d-flex flex-wrap ga-2 mb-3">
        <v-chip size="x-small" variant="outlined" prepend-icon="mdi-domain">
          {{ company.industry }}
        </v-chip>
        <v-chip size="x-small" variant="outlined" prepend-icon="mdi-map-marker">
          {{ company.city }}, {{ company.country }}
        </v-chip>
      </div>

      <v-divider class="mb-3" />

      <div class="d-flex justify-space-between align-center">
        <div class="d-flex ga-4">
          <div class="text-center">
            <div class="text-caption text-grey">Health</div>
            <div class="text-subtitle-2 font-weight-bold" :class="healthTextClass">
              {{ company.healthScore }}
            </div>
          </div>
          <div class="text-center">
            <div class="text-caption text-grey">MRR</div>
            <div class="text-subtitle-2 font-weight-bold">
              ${{ formatMrr(company.mrr) }}
            </div>
          </div>
          <div class="text-center">
            <div class="text-caption text-grey">Plan</div>
            <div class="text-subtitle-2 font-weight-bold text-capitalize">
              {{ company.planTier }}
            </div>
          </div>
        </div>

        <HealthGauge :score="company.healthScore" :size="56" :show-label="false" />
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Company } from '~/types'

const props = defineProps<{
  company: Company
}>()

const statusColor = computed(() => {
  switch (props.company.status) {
    case 'active': return 'success'
    case 'prospect': return 'info'
    case 'churned': return 'error'
    default: return 'grey'
  }
})

const healthTextClass = computed(() => {
  if (props.company.healthScore >= 70) return 'text-success'
  if (props.company.healthScore >= 40) return 'text-warning'
  return 'text-error'
})

function formatMrr(mrr: number): string {
  if (mrr >= 1000) return `${(mrr / 1000).toFixed(1)}k`
  return mrr.toString()
}
</script>

<style scoped lang="scss">
.company-card {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(99, 102, 241, 0.3);
    transform: translateY(-2px);
  }
}
</style>
