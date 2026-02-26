<template>
  <v-timeline density="compact" side="end" class="customer-timeline">
    <v-timeline-item
      v-for="event in events"
      :key="event.id"
      :dot-color="eventColor(event.type)"
      :icon="eventIcon(event.type)"
      size="small"
    >
      <div class="timeline-event">
        <div class="d-flex justify-space-between align-center mb-1">
          <span class="text-subtitle-2 font-weight-medium">{{ event.title }}</span>
          <span class="text-caption text-grey">{{ formatDate(event.date) }}</span>
        </div>
        <p class="text-body-2 text-grey mb-0">{{ event.description }}</p>
        <div v-if="event.tags?.length" class="d-flex ga-1 mt-1">
          <v-chip
            v-for="tag in event.tags"
            :key="tag"
            size="x-small"
            variant="outlined"
          >
            {{ tag }}
          </v-chip>
        </div>
      </div>
    </v-timeline-item>
  </v-timeline>
</template>

<script setup lang="ts">
import { format } from 'date-fns'

interface TimelineEvent {
  id: number
  type: string
  title: string
  description: string
  date: string
  tags?: string[]
}

defineProps<{
  events: TimelineEvent[]
}>()

function eventColor(type: string): string {
  const colors: Record<string, string> = {
    conversation: 'primary',
    feedback: 'warning',
    health_change: 'info',
    note: 'success',
    deal: 'secondary',
    contact: 'teal',
  }
  return colors[type] || 'grey'
}

function eventIcon(type: string): string {
  const icons: Record<string, string> = {
    conversation: 'mdi-chat',
    feedback: 'mdi-comment-text',
    health_change: 'mdi-heart-pulse',
    note: 'mdi-note-text',
    deal: 'mdi-handshake',
    contact: 'mdi-account',
  }
  return icons[type] || 'mdi-circle'
}

function formatDate(date: string): string {
  return format(new Date(date), 'MMM d, yyyy')
}
</script>

<style scoped lang="scss">
.customer-timeline {
  :deep(.v-timeline-item__body) {
    padding-top: 2px;
  }
}

.timeline-event {
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: background 0.15s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
  }
}
</style>
