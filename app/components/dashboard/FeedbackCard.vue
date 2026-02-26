<template>
  <v-card class="feedback-card mb-2" variant="flat" density="compact">
    <v-card-text class="pa-3">
      <div class="d-flex justify-space-between align-start mb-2">
        <h5 class="text-body-2 font-weight-medium" style="line-height: 1.4;">
          {{ item.title }}
        </h5>
        <v-chip
          :color="priorityColor(item.priority)"
          size="x-small"
          variant="flat"
          class="ml-2 flex-shrink-0"
        >
          {{ item.priority }}
        </v-chip>
      </div>

      <p v-if="item.description" class="text-caption text-grey mb-2 description-truncate">
        {{ item.description }}
      </p>

      <div class="d-flex align-center justify-space-between">
        <v-chip
          size="x-small"
          variant="outlined"
          class="text-capitalize"
        >
          {{ item.category }}
        </v-chip>

        <div class="d-flex align-center ga-1">
          <div class="d-flex">
            <v-avatar
              v-for="(logo, i) in displayLogos"
              :key="i"
              size="20"
              :style="{ marginLeft: i > 0 ? '-6px' : '0' }"
              :image="logo"
            />
          </div>
          <span v-if="item.voteCount > 0" class="text-caption text-grey ml-1">
            {{ item.voteCount }}
          </span>
        </div>
      </div>

      <div class="text-caption text-grey mt-2">
        {{ formatTimeAgo(item.createdAt) }}
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import type { FeedbackItem } from '~/types'

const props = defineProps<{
  item: FeedbackItem & { companyLogos?: string[] }
}>()

const displayLogos = computed(() => (props.item.companyLogos || []).slice(0, 4))

function priorityColor(priority: string): string {
  switch (priority) {
    case 'P0': return 'error'
    case 'P1': return 'warning'
    case 'P2': return 'info'
    default: return 'grey'
  }
}

function formatTimeAgo(date: string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}
</script>

<style scoped lang="scss">
.feedback-card {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  cursor: grab;
  transition: all 0.15s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.12);
  }

  &:active {
    cursor: grabbing;
    transform: rotate(2deg);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  }
}

.description-truncate {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
