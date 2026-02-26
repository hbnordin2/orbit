<template>
  <v-card variant="flat" class="activity-feed">
    <v-card-title class="d-flex justify-space-between align-center px-4 pt-4 pb-2">
      <span class="text-subtitle-1 font-weight-bold">Live Activity</span>
      <v-chip size="small" color="success" variant="flat" prepend-icon="mdi-circle-small">
        <span class="pulse-dot" />
        Live
      </v-chip>
    </v-card-title>

    <v-divider />

    <v-list class="activity-list pa-0" density="compact">
      <TransitionGroup name="slide-in">
        <v-list-item
          v-for="item in items"
          :key="item.id"
          class="activity-item px-4"
          :class="{ 'new-item': item._isNew }"
        >
          <template #prepend>
            <v-avatar size="32" :color="eventColor(item.eventType)" variant="tonal">
              <v-icon :icon="eventIcon(item.eventType)" size="16" />
            </v-avatar>
          </template>

          <v-list-item-title class="text-body-2">
            <strong>{{ item.actorName }}</strong>
            {{ eventVerb(item.eventType) }}
            <span class="text-primary">{{ item.entityName }}</span>
          </v-list-item-title>

          <v-list-item-subtitle class="text-caption">
            {{ formatTimeAgo(item.createdAt) }}
            <span v-if="item.companyName" class="text-grey-lighten-1">
              · {{ item.companyName }}
            </span>
          </v-list-item-subtitle>
        </v-list-item>
      </TransitionGroup>
    </v-list>
  </v-card>
</template>

<script setup lang="ts">
import { formatDistanceToNow } from 'date-fns'
import type { ActivityFeedItem } from '~/types'

withDefaults(defineProps<{
  items: ActivityFeedItem[]
  maxItems?: number
}>(), {
  maxItems: 20,
})

function eventIcon(type: string): string {
  const icons: Record<string, string> = {
    conversation_added: 'mdi-message-plus',
    feedback_submitted: 'mdi-comment-plus',
    health_changed: 'mdi-heart-pulse',
    note_created: 'mdi-note-plus',
    quote_starred: 'mdi-star',
    deal_updated: 'mdi-handshake',
    contact_added: 'mdi-account-plus',
    integration_synced: 'mdi-sync',
  }
  return icons[type] || 'mdi-bell'
}

function eventColor(type: string): string {
  const colors: Record<string, string> = {
    conversation_added: 'primary',
    feedback_submitted: 'warning',
    health_changed: 'info',
    note_created: 'success',
    quote_starred: 'amber',
    deal_updated: 'secondary',
    contact_added: 'teal',
    integration_synced: 'cyan',
  }
  return colors[type] || 'grey'
}

function eventVerb(type: string): string {
  const verbs: Record<string, string> = {
    conversation_added: 'added a conversation with',
    feedback_submitted: 'submitted feedback for',
    health_changed: 'health score changed for',
    note_created: 'created a note about',
    quote_starred: 'starred a quote from',
    deal_updated: 'updated deal status for',
    contact_added: 'added a contact at',
    integration_synced: 'synced data from',
  }
  return verbs[type] || 'updated'
}

function formatTimeAgo(date: string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}
</script>

<style scoped lang="scss">
.activity-feed {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  max-height: 500px;
  display: flex;
  flex-direction: column;
}

.activity-list {
  overflow-y: auto;
  flex: 1;
}

.activity-item {
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  transition: background 0.15s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.04);
  }

  &.new-item {
    animation: highlight 2s ease-out;
  }
}

@keyframes highlight {
  0% { background: rgba(99, 102, 241, 0.15); }
  100% { background: transparent; }
}

.slide-in-enter-active {
  transition: all 0.3s ease-out;
}
.slide-in-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}

.pulse-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>
