<template>
  <v-card
    class="conversation-card"
    variant="flat"
    :to="`/dashboard/conversations/${conversation.id}`"
    hover
  >
    <v-card-text class="pa-4">
      <div class="d-flex justify-space-between align-start mb-2">
        <div class="flex-grow-1">
          <h4 class="text-subtitle-1 font-weight-bold mb-1">{{ conversation.title }}</h4>
          <div class="d-flex align-center ga-2 mb-2">
            <v-avatar size="20" :image="conversation.companyLogoUrl" />
            <span class="text-caption text-grey">{{ conversation.companyName }}</span>
            <span class="text-caption text-grey">·</span>
            <span class="text-caption text-grey">{{ formatDate(conversation.recordedAt) }}</span>
            <span class="text-caption text-grey">·</span>
            <span class="text-caption text-grey">{{ formatDuration(conversation.durationSeconds) }}</span>
          </div>
        </div>
        <v-chip
          :color="sourceColor(conversation.source)"
          size="x-small"
          variant="tonal"
          :prepend-icon="sourceIcon(conversation.source)"
        >
          {{ conversation.source }}
        </v-chip>
      </div>

      <p class="text-body-2 text-grey mb-3 summary-text">
        {{ conversation.aiSummary }}
      </p>

      <div class="d-flex align-center justify-space-between">
        <div class="d-flex ga-2 align-center">
          <SentimentBadge :score="conversation.sentimentScore" size="x-small" />
          <v-chip size="x-small" variant="outlined" prepend-icon="mdi-format-quote-close">
            {{ conversation.quoteCount || 0 }} quotes
          </v-chip>
        </div>

        <div class="d-flex">
          <v-avatar
            v-for="(p, i) in displayParticipants"
            :key="i"
            size="24"
            :style="{ marginLeft: i > 0 ? '-8px' : '0', zIndex: displayParticipants.length - i }"
            color="grey-darken-3"
          >
            <span class="text-caption">{{ p.charAt(0) }}</span>
          </v-avatar>
          <v-avatar
            v-if="extraParticipants > 0"
            size="24"
            style="margin-left: -8px"
            color="grey-darken-2"
          >
            <span class="text-caption">+{{ extraParticipants }}</span>
          </v-avatar>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { format } from 'date-fns'

interface ConversationDisplay {
  id: number
  title: string
  companyName: string
  companyLogoUrl: string
  source: string
  recordedAt: string
  durationSeconds: number
  aiSummary: string
  sentimentScore: number
  quoteCount?: number
  participants: string[]
}

const props = defineProps<{
  conversation: ConversationDisplay
}>()

const displayParticipants = computed(() => props.conversation.participants.slice(0, 3))
const extraParticipants = computed(() => Math.max(0, props.conversation.participants.length - 3))

function formatDate(date: string): string {
  return format(new Date(date), 'MMM d, yyyy')
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  const remainingMins = mins % 60
  return `${hrs}h ${remainingMins}m`
}

function sourceColor(source: string): string {
  switch (source) {
    case 'granola': return 'deep-purple'
    case 'recording': return 'red'
    default: return 'blue-grey'
  }
}

function sourceIcon(source: string): string {
  switch (source) {
    case 'granola': return 'mdi-brain'
    case 'recording': return 'mdi-video'
    default: return 'mdi-pencil'
  }
}
</script>

<style scoped lang="scss">
.conversation-card {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(99, 102, 241, 0.3);
  }
}

.summary-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
