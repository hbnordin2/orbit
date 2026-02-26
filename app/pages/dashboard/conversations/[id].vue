<template>
  <div class="conversation-detail">
    <!-- Back Nav -->
    <v-btn
      variant="text"
      color="grey"
      size="small"
      class="mb-4"
      to="/dashboard/conversations"
      prepend-icon="mdi-arrow-left"
    >
      Back to Conversations
    </v-btn>

    <!-- Loading -->
    <div v-if="loading" class="py-12 text-center">
      <v-progress-circular indeterminate color="indigo" size="48" />
    </div>

    <template v-else-if="conversation">
      <!-- =================================================================== -->
      <!-- Header -->
      <!-- =================================================================== -->
      <v-card class="detail-header mb-6 pa-5" rounded="xl" variant="outlined">
        <div class="d-flex align-center justify-space-between flex-wrap ga-4">
          <div>
            <h1 class="text-h5 font-weight-bold mb-2">{{ conversation.title }}</h1>
            <div class="d-flex align-center ga-3 flex-wrap">
              <NuxtLink
                :to="`/dashboard/customers/${conversation.companyId}`"
                class="d-flex align-center ga-1 text-decoration-none text-indigo-lighten-1"
              >
                <v-icon icon="mdi-domain" size="16" />
                {{ conversation.company?.name || 'Unknown Company' }}
              </NuxtLink>
              <span class="text-caption text-medium-emphasis">
                <v-icon icon="mdi-calendar-outline" size="12" />
                {{ formatDate(conversation.recordedAt) }}
              </span>
              <span class="text-caption text-medium-emphasis">
                <v-icon icon="mdi-clock-outline" size="12" />
                {{ formatDuration(conversation.durationSeconds) }}
              </span>
              <v-chip
                size="small"
                :color="getSourceColor(conversation.source)"
                variant="tonal"
                :prepend-icon="getSourceIcon(conversation.source)"
              >
                {{ conversation.source }}
              </v-chip>
              <v-chip
                size="small"
                :color="getSentimentColor(conversation.sentimentScore)"
                variant="tonal"
              >
                Sentiment: {{ (conversation.sentimentScore * 100).toFixed(0) }}%
              </v-chip>
            </div>
          </div>
          <div class="d-flex ga-2">
            <v-btn variant="tonal" color="indigo" prepend-icon="mdi-download">Export</v-btn>
            <v-btn variant="tonal" color="grey" icon="mdi-dots-vertical" />
          </div>
        </div>
      </v-card>

      <!-- =================================================================== -->
      <!-- Video Player (if exists) -->
      <!-- =================================================================== -->
      <v-card
        v-if="conversation.videoUrl"
        class="video-card mb-6 pa-0"
        rounded="xl"
        variant="outlined"
      >
        <div class="video-wrapper">
          <video
            ref="videoRef"
            :src="conversation.videoUrl"
            controls
            crossorigin="anonymous"
            class="video-player"
          >
            <source :src="conversation.videoUrl" type="video/mp4" />
          </video>
        </div>
      </v-card>

      <!-- =================================================================== -->
      <!-- Main Content: Two-column on desktop -->
      <!-- =================================================================== -->
      <v-row>
        <!-- Left Column: Summary + Transcript -->
        <v-col cols="12" md="8">
          <!-- AI Summary Card -->
          <v-card class="summary-card mb-6 pa-5" rounded="xl" variant="outlined">
            <div class="d-flex align-center ga-2 mb-3">
              <v-icon icon="mdi-robot-outline" color="indigo" size="20" />
              <h2 class="text-h6 font-weight-bold">AI Summary</h2>
            </div>
            <p class="text-body-1 mb-4" style="line-height: 1.7">
              {{ conversation.aiSummary }}
            </p>

            <!-- Action Items -->
            <div v-if="actionItems.length > 0" class="mb-4">
              <h3 class="text-subtitle-2 font-weight-bold mb-2">Action Items</h3>
              <v-list density="compact" bg-color="transparent">
                <v-list-item
                  v-for="(item, idx) in actionItems"
                  :key="idx"
                  :prepend-icon="item.done ? 'mdi-checkbox-marked-circle' : 'mdi-checkbox-blank-circle-outline'"
                  class="px-0"
                >
                  <v-list-item-title
                    class="text-body-2"
                    :class="{ 'text-decoration-line-through text-medium-emphasis': item.done }"
                  >
                    {{ item.text }}
                  </v-list-item-title>
                </v-list-item>
              </v-list>
            </div>

            <!-- Topic Tags -->
            <div class="d-flex ga-2 flex-wrap">
              <v-chip
                v-for="tag in topicTags"
                :key="tag"
                size="small"
                variant="tonal"
                color="indigo"
              >
                {{ tag }}
              </v-chip>
            </div>
          </v-card>

          <!-- Transcript -->
          <v-card class="transcript-card pa-5" rounded="xl" variant="outlined">
            <div class="d-flex align-center justify-space-between mb-4">
              <div class="d-flex align-center ga-2">
                <v-icon icon="mdi-text" color="teal" size="20" />
                <h2 class="text-h6 font-weight-bold">Transcript</h2>
              </div>
              <v-btn variant="text" size="small" color="grey" prepend-icon="mdi-content-copy">
                Copy
              </v-btn>
            </div>
            <div
              class="transcript-content"
              v-html="sanitizedTranscript"
            />
          </v-card>
        </v-col>

        <!-- Right Column: Key Quotes + Participants -->
        <v-col cols="12" md="4">
          <!-- Key Quotes -->
          <v-card class="quotes-sidebar mb-6 pa-5" rounded="xl" variant="outlined">
            <div class="d-flex align-center ga-2 mb-4">
              <v-icon icon="mdi-format-quote-close" color="amber" size="20" />
              <h2 class="text-h6 font-weight-bold">Key Quotes</h2>
              <v-spacer />
              <v-chip size="x-small" color="indigo" variant="tonal">
                {{ quotes.length }}
              </v-chip>
            </div>

            <div class="quotes-list">
              <div
                v-for="quote in quotes"
                :key="quote.id"
                class="quote-item mb-4 pa-3 rounded-lg"
                :class="{ 'quote-item--highlighted': highlightedQuoteId === quote.id }"
                @click="scrollToTimestamp(quote.timestampSeconds)"
              >
                <p class="text-body-2 font-italic mb-2" style="line-height: 1.5">
                  "{{ quote.quoteText }}"
                </p>
                <div class="d-flex align-center justify-space-between">
                  <div>
                    <span class="text-caption font-weight-medium">{{ quote.speakerName }}</span>
                    <span class="text-caption text-medium-emphasis ml-2">
                      {{ formatTimestamp(quote.timestampSeconds) }}
                    </span>
                  </div>
                  <div class="d-flex align-center ga-1">
                    <v-chip
                      size="x-small"
                      :color="getQuoteSentimentColor(quote.sentiment)"
                      variant="tonal"
                    >
                      {{ quote.sentiment }}
                    </v-chip>
                    <v-btn
                      :icon="quote.isStarred ? 'mdi-star' : 'mdi-star-outline'"
                      :color="quote.isStarred ? 'amber' : 'grey'"
                      variant="text"
                      size="x-small"
                      @click.stop="toggleStar(quote.id)"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div v-if="quotes.length === 0" class="text-center py-6">
              <p class="text-body-2 text-medium-emphasis">No quotes extracted yet</p>
            </div>
          </v-card>

          <!-- Participants -->
          <v-card class="participants-card pa-5" rounded="xl" variant="outlined">
            <div class="d-flex align-center ga-2 mb-4">
              <v-icon icon="mdi-account-group-outline" color="deep-purple" size="20" />
              <h2 class="text-h6 font-weight-bold">Participants</h2>
            </div>
            <v-list density="compact" bg-color="transparent">
              <v-list-item
                v-for="participant in participants"
                :key="participant.name"
                class="px-0"
              >
                <template #prepend>
                  <v-avatar
                    :color="participant.color"
                    size="32"
                    variant="tonal"
                  >
                    <span class="text-caption font-weight-bold">
                      {{ participant.name.charAt(0) }}
                    </span>
                  </v-avatar>
                </template>
                <v-list-item-title class="text-body-2 font-weight-medium">
                  {{ participant.name }}
                </v-list-item-title>
                <v-list-item-subtitle class="text-caption">
                  {{ participant.role }}
                </v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'
import type { Conversation, ConversationQuote, Company } from '~/types'

definePageMeta({
  layout: 'dashboard',
})

const route = useRoute()
const conversationId = computed(() => route.params.id as string)

useHead({
  title: computed(() => conversation.value?.title || 'Conversation Detail'),
})

// ---------------------------------------------------------------------------
// Markdown renderer
// ---------------------------------------------------------------------------
const md = new MarkdownIt({ html: false, linkify: true, typographer: true })

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------
const loading = ref(true)
const conversation = ref<(Conversation & { company?: Company }) | null>(null)
const quotes = ref<ConversationQuote[]>([])
const highlightedQuoteId = ref<string | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)

const actionItems = ref([
  { text: 'Increase API rate limit for BritTech enterprise tier', done: false },
  { text: 'Send SSO implementation timeline by Friday', done: false },
  { text: 'Schedule follow-up call for contract renewal', done: true },
  { text: 'Share updated pricing for 2-year commitment', done: false },
])

const topicTags = ref(['roadmap', 'pricing', 'enterprise', 'AI features', 'integrations', 'expansion'])

const participants = ref([
  { name: 'Sarah Chen', role: 'Customer Success Manager', color: 'indigo' },
  { name: 'David Park', role: 'CTO, Acme Corp', color: 'teal' },
  { name: 'Lisa Wang', role: 'VP Product, Acme Corp', color: 'pink' },
  { name: 'Alex Kim', role: 'Account Executive', color: 'amber' },
])

const transcriptMarkdown = `## Meeting: Q4 Review & Roadmap Discussion

**Sarah Chen** (00:00): Good morning everyone! Thanks for joining today's Q4 review. Let's start with a quick overview of your usage metrics this quarter.

**David Park** (01:15): Thanks Sarah. We've been really happy with the platform. Our team has been using the AI insights feature daily and it's been a game-changer for our customer success workflow.

**Lisa Wang** (03:42): I want to echo what David said. The transcript analysis has caught several churn signals we would have completely missed. That alone justified the subscription for us.

**Sarah Chen** (05:20): That's great to hear! Let me share some numbers. Your team has processed 45 conversations this quarter, up 60% from Q3. The average sentiment score across all conversations is 0.72, which is very healthy.

**David Park** (08:30): We're actually looking at expanding to three more teams. The product team and two regional offices in London and Tokyo want access too.

**Alex Kim** (10:15): That's fantastic. We can definitely discuss volume pricing for that. For 3 additional teams, you'd be looking at our Enterprise Plus tier which includes priority support and custom integrations.

**Lisa Wang** (12:45): Speaking of integrations - we really need the Salesforce connector. Is that on the roadmap?

**Sarah Chen** (13:20): Yes! Salesforce integration is planned for Q2 2025. We're also building out a more robust API that would let you build custom integrations if needed before then.

**David Park** (15:00): We also need better export options for reports. Our CFO wants to pull data directly into their board deck format.

**Sarah Chen** (16:30): Noted. I'll make sure that feedback gets added to our product board. We've been hearing similar requests from other enterprise customers.

**David Park** (18:00): One more thing - we really appreciate the fast response times from your support team. The API rate limiting issue last week was resolved within 2 hours.

**Sarah Chen** (19:15): I'm glad to hear that. Let's schedule a follow-up call next month to discuss the expansion timeline and pricing in detail.

**All** (20:00): Sounds great. Thanks everyone!`

onMounted(async () => {
  await new Promise((resolve) => setTimeout(resolve, 500))

  conversation.value = {
    id: conversationId.value,
    title: 'Q4 Review & Roadmap Discussion',
    companyId: '1',
    company: {
      id: '1',
      name: 'Acme Corp',
      domain: 'acme.com',
      logoUrl: null,
      industry: 'SaaS',
      planTier: 'enterprise',
      healthScore: 85,
      mrr: 12500,
      country: 'United States',
      city: 'San Francisco',
      latitude: 37.77,
      longitude: -122.42,
      employeeCount: 250,
      foundedYear: 2018,
      status: 'active',
      createdAt: '2024-01-15',
      updatedAt: '2025-02-20',
    },
    source: 'granola',
    videoUrl: null,
    durationSeconds: 2400,
    transcriptText: transcriptMarkdown,
    aiSummary: 'Discussed Q4 performance metrics and customer satisfaction. Acme Corp is planning to expand usage to 3 additional teams (product team, London office, Tokyo office). Key requests include Salesforce integration (planned Q2 2025), better report export options, and enterprise volume pricing. Customer sentiment is very positive with 60% increase in platform usage. Support quality was praised. Follow-up meeting scheduled for next month.',
    sentimentScore: 0.72,
    participantIds: ['p1', 'p2', 'p3', 'p4'],
    recordedAt: '2025-02-20',
    createdAt: '2025-02-20',
  }

  quotes.value = [
    { id: 'q1', conversationId: conversationId.value, companyId: '1', quoteText: 'The AI insights feature is a game-changer for our customer success workflow.', speakerName: 'David Park', timestampSeconds: 75, sentiment: 'positive', topicTags: ['ai', 'success'], isStarred: true, createdAt: '2025-02-20' },
    { id: 'q2', conversationId: conversationId.value, companyId: '1', quoteText: 'The transcript analysis has caught several churn signals we would have completely missed.', speakerName: 'Lisa Wang', timestampSeconds: 222, sentiment: 'positive', topicTags: ['transcripts', 'churn'], isStarred: true, createdAt: '2025-02-20' },
    { id: 'q3', conversationId: conversationId.value, companyId: '1', quoteText: 'We really need the Salesforce connector. Is that on the roadmap?', speakerName: 'Lisa Wang', timestampSeconds: 765, sentiment: 'neutral', topicTags: ['salesforce', 'integrations'], isStarred: false, createdAt: '2025-02-20' },
    { id: 'q4', conversationId: conversationId.value, companyId: '1', quoteText: 'We also need better export options for reports. Our CFO wants to pull data directly into their board deck format.', speakerName: 'David Park', timestampSeconds: 900, sentiment: 'neutral', topicTags: ['export', 'reports'], isStarred: false, createdAt: '2025-02-20' },
    { id: 'q5', conversationId: conversationId.value, companyId: '1', quoteText: "We're actually looking at expanding to three more teams.", speakerName: 'David Park', timestampSeconds: 510, sentiment: 'positive', topicTags: ['expansion'], isStarred: true, createdAt: '2025-02-20' },
  ]

  loading.value = false
})

// ---------------------------------------------------------------------------
// Sanitized transcript
// ---------------------------------------------------------------------------
const sanitizedTranscript = computed(() => {
  if (!conversation.value?.transcriptText) return ''
  const rawHtml = md.render(conversation.value.transcriptText)
  return DOMPurify.sanitize(rawHtml)
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMMM d, yyyy')
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  if (m >= 60) {
    const h = Math.floor(m / 60)
    const rem = m % 60
    return `${h}h ${rem}m`
  }
  return `${m} min`
}

function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

function getSourceColor(source: string): string {
  switch (source) {
    case 'granola': return 'amber'
    case 'recording': return 'teal'
    default: return 'grey'
  }
}

function getSourceIcon(source: string): string {
  switch (source) {
    case 'granola': return 'mdi-grain'
    case 'recording': return 'mdi-video-outline'
    default: return 'mdi-pencil-outline'
  }
}

function getSentimentColor(score: number): string {
  if (score > 0.3) return 'success'
  if (score < -0.3) return 'error'
  return 'warning'
}

function getQuoteSentimentColor(sentiment: string): string {
  switch (sentiment) {
    case 'positive': return 'success'
    case 'negative': return 'error'
    default: return 'grey'
  }
}

function toggleStar(quoteId: string) {
  const quote = quotes.value.find((q) => q.id === quoteId)
  if (quote) {
    quote.isStarred = !quote.isStarred
  }
}

function scrollToTimestamp(seconds: number) {
  if (videoRef.value) {
    videoRef.value.currentTime = seconds
    videoRef.value.play()
  }
  // Highlight the quote briefly
  const quote = quotes.value.find((q) => q.timestampSeconds === seconds)
  if (quote) {
    highlightedQuoteId.value = quote.id
    setTimeout(() => {
      highlightedQuoteId.value = null
    }, 2000)
  }
}
</script>

<style lang="scss" scoped>
.conversation-detail {
  max-width: 1200px;
  margin: 0 auto;
}

.detail-header,
.summary-card,
.transcript-card,
.quotes-sidebar,
.participants-card,
.video-card {
  background: rgba(255, 255, 255, 0.02) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
}

// ---------------------------------------------------------------------------
// Video
// ---------------------------------------------------------------------------
.video-wrapper {
  position: relative;
  padding-top: 56.25%; // 16:9
  background: #000;
  border-radius: inherit;
  overflow: hidden;
}

.video-player {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

// ---------------------------------------------------------------------------
// Transcript
// ---------------------------------------------------------------------------
.transcript-content {
  :deep(h2) {
    font-size: 1.2rem;
    font-weight: 700;
    margin-bottom: 16px;
    color: rgba(255, 255, 255, 0.9);
  }

  :deep(p) {
    margin-bottom: 12px;
    line-height: 1.7;
    color: rgba(255, 255, 255, 0.75);
  }

  :deep(strong) {
    color: rgba(255, 255, 255, 0.95);
    font-weight: 600;
  }
}

// ---------------------------------------------------------------------------
// Quotes
// ---------------------------------------------------------------------------
.quotes-list {
  max-height: 600px;
  overflow-y: auto;
}

.quote-item {
  border: 1px solid rgba(255, 255, 255, 0.06);
  cursor: pointer;
  transition: border-color 0.3s ease, background 0.3s ease;

  &:hover {
    border-color: rgba(99, 102, 241, 0.3);
    background: rgba(99, 102, 241, 0.05);
  }

  &--highlighted {
    border-color: rgba(251, 191, 36, 0.5) !important;
    background: rgba(251, 191, 36, 0.08) !important;
  }
}
</style>
