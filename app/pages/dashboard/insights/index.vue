<template>
  <div class="insights-page">
    <!-- ===================================================================== -->
    <!-- Page Header -->
    <!-- ===================================================================== -->
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap ga-4">
      <div>
        <h1 class="text-h5 font-weight-bold">AI Insights</h1>
        <p class="text-body-2 text-medium-emphasis">
          Ask questions about your customer data
        </p>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- Two-Column Layout -->
    <!-- ===================================================================== -->
    <v-row>
      <!-- Sidebar: Saved Queries -->
      <v-col cols="12" md="3">
        <v-card class="sidebar-card" rounded="xl" variant="outlined" height="100%">
          <v-card-title class="d-flex align-center justify-space-between pb-0">
            <span class="text-subtitle-1 font-weight-bold">Saved Queries</span>
            <v-btn
              icon="mdi-plus"
              variant="tonal"
              size="x-small"
              color="primary"
              @click="startNewQuery"
            />
          </v-card-title>
          <v-card-text class="pa-3">
            <v-list density="compact" nav class="saved-queries-list">
              <v-list-item
                v-for="query in savedQueries"
                :key="query.id"
                :active="activeQueryId === query.id"
                rounded="lg"
                class="mb-1"
                @click="loadQuery(query)"
              >
                <v-list-item-title class="text-body-2">
                  {{ query.queryText }}
                </v-list-item-title>
                <v-list-item-subtitle class="text-caption">
                  {{ formatDate(query.lastRunAt || query.createdAt) }}
                </v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Chat Area -->
      <v-col cols="12" md="9">
        <v-card class="chat-card d-flex flex-column" rounded="xl" variant="outlined" style="height: 75vh">
          <!-- Messages Container -->
          <div ref="messagesContainerRef" class="chat-messages flex-grow-1 pa-6">
            <!-- Empty State: Example Queries -->
            <div v-if="messages.length === 0" class="d-flex flex-column align-center justify-center fill-height">
              <v-icon icon="mdi-head-lightbulb-outline" size="48" color="primary" class="mb-4" />
              <h3 class="text-h6 font-weight-bold mb-2">What would you like to know?</h3>
              <p class="text-body-2 text-medium-emphasis mb-6">
                Ask anything about your customers, feedback, or conversations.
              </p>
              <v-row style="max-width: 600px">
                <v-col
                  v-for="example in exampleQueries"
                  :key="example"
                  cols="6"
                >
                  <v-card
                    class="example-card pa-4"
                    rounded="lg"
                    variant="outlined"
                    @click="sendMessage(example)"
                  >
                    <p class="text-body-2">{{ example }}</p>
                  </v-card>
                </v-col>
              </v-row>
            </div>

            <!-- Message Bubbles -->
            <template v-else>
              <div
                v-for="(msg, idx) in messages"
                :key="idx"
                class="message-row mb-4"
                :class="msg.role === 'user' ? 'message-row--user' : 'message-row--assistant'"
              >
                <!-- Assistant avatar -->
                <v-avatar
                  v-if="msg.role === 'assistant'"
                  size="32"
                  color="primary"
                  variant="tonal"
                  class="mr-3 flex-shrink-0"
                >
                  <v-icon icon="mdi-robot-outline" size="18" />
                </v-avatar>

                <div
                  class="message-bubble pa-4 rounded-lg"
                  :class="msg.role === 'user' ? 'bubble-user' : 'bubble-assistant'"
                >
                  <div v-if="msg.role === 'assistant'" v-html="msg.content" class="assistant-content" />
                  <p v-else class="text-body-2 mb-0">{{ msg.content }}</p>

                  <!-- Source citations -->
                  <div v-if="msg.sources && msg.sources.length > 0" class="d-flex ga-2 flex-wrap mt-3">
                    <v-chip
                      v-for="source in msg.sources"
                      :key="source.label"
                      size="x-small"
                      variant="tonal"
                      color="primary"
                      :to="source.link"
                      prepend-icon="mdi-link-variant"
                    >
                      {{ source.label }}
                    </v-chip>
                  </div>
                </div>
              </div>

              <!-- Typing Indicator -->
              <div v-if="isStreaming" class="message-row message-row--assistant mb-4">
                <v-avatar size="32" color="primary" variant="tonal" class="mr-3 flex-shrink-0">
                  <v-icon icon="mdi-robot-outline" size="18" />
                </v-avatar>
                <div class="message-bubble bubble-assistant pa-4 rounded-lg">
                  <div class="typing-indicator d-flex ga-1 align-center">
                    <span class="typing-dot" />
                    <span class="typing-dot" />
                    <span class="typing-dot" />
                  </div>
                </div>
              </div>
            </template>
          </div>

          <!-- Input Area -->
          <div class="chat-input pa-4 pt-0">
            <v-textarea
              v-model="inputText"
              placeholder="Ask about your customers, feedback, or trends..."
              variant="outlined"
              density="compact"
              rounded="lg"
              rows="2"
              auto-grow
              hide-details
              :disabled="isStreaming"
              @keydown.enter.exact.prevent="sendMessage(inputText)"
            >
              <template #append-inner>
                <v-btn
                  icon="mdi-send"
                  variant="tonal"
                  color="primary"
                  size="small"
                  :disabled="!inputText.trim() || isStreaming"
                  @click="sendMessage(inputText)"
                />
              </template>
            </v-textarea>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import type { AiQuery } from '~/types'

definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'AI Insights',
})

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ChatSource {
  label: string
  link: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  sources?: ChatSource[]
}

// ---------------------------------------------------------------------------
// Saved queries
// ---------------------------------------------------------------------------
const savedQueries = ref<AiQuery[]>([
  { id: 'q-1', queryText: 'Which customers are most at risk of churning?', lastResponseSummary: 'SGFinance and BerlinOps show the highest churn risk based on declining health scores and reduced engagement.', isSaved: true, runCount: 5, lastRunAt: '2025-02-20', createdBy: 'Sarah Chen', createdAt: '2025-01-15' },
  { id: 'q-2', queryText: 'Summarize feedback from enterprise customers', lastResponseSummary: 'Enterprise customers primarily request SSO support, Salesforce integration, and better export options.', isSaved: true, runCount: 3, lastRunAt: '2025-02-18', createdBy: 'Alex Kim', createdAt: '2025-01-20' },
  { id: 'q-3', queryText: 'What are the top 5 requested features?', lastResponseSummary: 'Top 5: SSO/SAML support, Salesforce connector, Report exports, AI auto-tagging, Health score transparency.', isSaved: true, runCount: 8, lastRunAt: '2025-02-22', createdBy: 'Emma Johansson', createdAt: '2025-02-01' },
  { id: 'q-4', queryText: 'How has NPS changed over the last quarter?', lastResponseSummary: 'NPS improved from 65 to 72 over Q4, driven by enterprise customer satisfaction.', isSaved: true, runCount: 2, lastRunAt: '2025-02-10', createdBy: 'Jordan Lee', createdAt: '2025-02-05' },
])

const activeQueryId = ref<string | null>(null)

// ---------------------------------------------------------------------------
// Example queries for empty state
// ---------------------------------------------------------------------------
const exampleQueries = [
  'What are customers saying about MCP?',
  'Which customers are most at risk of churning?',
  'Summarize feedback from enterprise customers',
  'What are the top 5 requested features?',
]

// ---------------------------------------------------------------------------
// Chat messages (pre-seeded with a sample conversation)
// ---------------------------------------------------------------------------
const messages = ref<ChatMessage[]>([
  {
    role: 'user',
    content: 'Which customers are most at risk of churning?',
  },
  {
    role: 'assistant',
    content: '<p>Based on the current health scores and engagement data, here are the customers most at risk of churning:</p><ol><li><strong>MoscowData</strong> (Health: 28) - Already churned. Last active in November 2024 with declining engagement over 3 months prior.</li><li><strong>SGFinance</strong> (Health: 32) - Critical risk. Login frequency dropped 60% in the last 30 days. Last conversation was January 30th with negative sentiment.</li><li><strong>BerlinOps</strong> (Health: 48) - Moderate risk. Support ticket volume increased 3x while NPS dropped from 7 to 4. Open feedback about missing integrations.</li></ol><p>I recommend scheduling check-in calls with SGFinance and BerlinOps this week to address their concerns proactively.</p>',
    sources: [
      { label: 'SGFinance Conversation', link: '/dashboard/conversations/1' },
      { label: 'BerlinOps Feedback', link: '/dashboard/feedback' },
      { label: 'Health Score Trends', link: '/dashboard/reports' },
    ],
  },
  {
    role: 'user',
    content: 'What specific issues is SGFinance facing?',
  },
  {
    role: 'assistant',
    content: '<p>SGFinance has raised several concerns in recent conversations:</p><ul><li><strong>Health score algorithm transparency</strong> - They want to understand how their score is calculated and what factors contribute to it.</li><li><strong>API rate limiting</strong> - Their engineering team hit rate limits during a data migration and requested clearer documentation.</li><li><strong>Missing Salesforce integration</strong> - Their sales team uses Salesforce heavily and needs bidirectional sync with Orbit.</li></ul><p>Their primary contact, the VP of Customer Success, expressed frustration in the last call about the lack of visibility into the health score methodology. This was flagged as a <strong>P2 priority</strong> feedback item.</p>',
    sources: [
      { label: 'SGFinance Profile', link: '/dashboard/customers/5' },
      { label: 'Health Score Feedback', link: '/dashboard/feedback' },
    ],
  },
])

// ---------------------------------------------------------------------------
// AI response simulation data
// ---------------------------------------------------------------------------
const aiResponses: Record<string, { content: string; sources: ChatSource[] }> = {
  'What are customers saying about MCP?': {
    content: '<p>Analysis of recent conversations mentioning MCP (Model Context Protocol):</p><ul><li><strong>Acme Corp</strong> is excited about MCP integration possibilities and mentioned it in their last 3 conversations. They see it as a way to connect their internal tools.</li><li><strong>TokyoAI</strong> has been experimenting with MCP connectors and requested native support in Orbit for pulling conversation data via MCP.</li><li><strong>NYC Systems</strong> asked about MCP security implications and whether Orbit plans to expose data through MCP endpoints.</li></ul><p>Overall sentiment around MCP is <strong>positive</strong> (0.72 average), with enterprise customers showing the most interest.</p>',
    sources: [
      { label: 'Acme Corp Conversations', link: '/dashboard/conversations/1' },
      { label: 'TokyoAI Profile', link: '/dashboard/customers/4' },
    ],
  },
  'Summarize feedback from enterprise customers': {
    content: '<p>Enterprise customers (Acme Corp, TokyoAI, NYC Systems) have submitted <strong>18 feedback items</strong> in the last 90 days. Key themes:</p><ol><li><strong>SSO / SAML Support</strong> (P0) - All three enterprise accounts list this as a blocker. Currently in progress with a Q1 2025 target.</li><li><strong>Salesforce CRM Connector</strong> (P1) - Requested by 4 companies. Bidirectional sync is the most-wanted feature overall.</li><li><strong>Report Export</strong> (P1) - CSV and PDF exports needed for board presentations. 12 votes.</li><li><strong>Custom Dashboard Widgets</strong> (P2) - NYC Systems specifically wants configurable KPI cards.</li></ol><p>Satisfaction with current features is high (NPS 78 for enterprise tier), but expansion is blocked until SSO ships.</p>',
    sources: [
      { label: 'Feature Radar', link: '/dashboard/features' },
      { label: 'Feedback Board', link: '/dashboard/feedback' },
      { label: 'Acme Corp Profile', link: '/dashboard/customers/1' },
    ],
  },
  'What are the top 5 requested features?': {
    content: '<p>Here are the top 5 most-requested features by mention count:</p><ol><li><strong>SSO / SAML Support</strong> - 18 mentions, P0 priority, currently in progress (Q1 2025 target)</li><li><strong>Salesforce CRM Connector</strong> - 15 mentions, P1 priority, planned for Q2 2025</li><li><strong>Report Export (CSV/PDF)</strong> - 12 mentions, P1 priority, planned for Q2 2025</li><li><strong>AI Auto-tagging for Transcripts</strong> - 11 mentions, P1 priority, under review</li><li><strong>Health Score Transparency</strong> - 9 mentions, P2 priority, under review</li></ol><p>These 5 features account for <strong>68%</strong> of all feature request mentions across your customer base.</p>',
    sources: [
      { label: 'Feature Radar', link: '/dashboard/features' },
      { label: 'Feedback Board', link: '/dashboard/feedback' },
    ],
  },
}

const defaultAiResponse = {
  content: '<p>I analyzed your customer data and here is what I found:</p><p>Based on the conversations, feedback, and health metrics across your portfolio, the key trends are positive overall. Customer engagement is up 12% month-over-month, with enterprise accounts showing the strongest growth.</p><p>Would you like me to dive deeper into any specific area?</p>',
  sources: [
    { label: 'Dashboard Overview', link: '/dashboard' },
  ],
}

// ---------------------------------------------------------------------------
// Streaming simulation
// ---------------------------------------------------------------------------
const inputText = ref('')
const isStreaming = ref(false)
const messagesContainerRef = ref<HTMLElement | null>(null)

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainerRef.value) {
      messagesContainerRef.value.scrollTop = messagesContainerRef.value.scrollHeight
    }
  })
}

function sendMessage(text: string) {
  const trimmed = text.trim()
  if (!trimmed || isStreaming.value) return

  messages.value.push({ role: 'user', content: trimmed })
  inputText.value = ''
  isStreaming.value = true
  scrollToBottom()

  const response = aiResponses[trimmed] || defaultAiResponse
  const fullContent = response.content

  // Simulate streaming delay
  setTimeout(() => {
    // Start word-by-word reveal
    const words = fullContent.split(/(?<=\s)/)
    let currentContent = ''
    let wordIndex = 0

    const streamMsg: ChatMessage = {
      role: 'assistant',
      content: '',
      sources: [],
    }
    messages.value.push(streamMsg)
    isStreaming.value = false

    const interval = setInterval(() => {
      if (wordIndex < words.length) {
        currentContent += words[wordIndex]
        streamMsg.content = currentContent
        wordIndex++
        scrollToBottom()
      } else {
        clearInterval(interval)
        streamMsg.content = fullContent
        streamMsg.sources = response.sources
        scrollToBottom()
      }
    }, 25)
  }, 1200)
}

// ---------------------------------------------------------------------------
// Sidebar interactions
// ---------------------------------------------------------------------------
function startNewQuery() {
  activeQueryId.value = null
  messages.value = []
}

function loadQuery(query: AiQuery) {
  activeQueryId.value = query.id
  messages.value = []
  sendMessage(query.queryText)
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d')
}
</script>

<style lang="scss" scoped>
.insights-page {
  max-width: 1400px;
  margin: 0 auto;
}

.sidebar-card {
  background: rgba(255, 255, 255, 0.04) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
}

.saved-queries-list {
  background: transparent !important;
}

.chat-card {
  background: rgba(255, 255, 255, 0.04) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
}

.chat-messages {
  overflow-y: auto;
  scroll-behavior: smooth;
}

// ---------------------------------------------------------------------------
// Example query cards
// ---------------------------------------------------------------------------
.example-card {
  background: rgba(255, 255, 255, 0.05) !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;

  &:hover {
    border-color: rgba(99, 102, 241, 0.4) !important;
    background: rgba(99, 102, 241, 0.05) !important;
  }
}

// ---------------------------------------------------------------------------
// Message bubbles
// ---------------------------------------------------------------------------
.message-row {
  display: flex;
  align-items: flex-start;

  &--user {
    justify-content: flex-end;
  }

  &--assistant {
    justify-content: flex-start;
  }
}

.message-bubble {
  max-width: 80%;
}

.bubble-user {
  background: rgba(99, 102, 241, 0.15);
  color: rgba(255, 255, 255, 0.9);
}

.bubble-assistant {
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.85);
}

.assistant-content {
  :deep(p) {
    margin-bottom: 8px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  :deep(ol),
  :deep(ul) {
    padding-left: 20px;
    margin-bottom: 8px;
  }

  :deep(li) {
    margin-bottom: 4px;
  }

  :deep(strong) {
    color: #36A2EF;
  }
}

// ---------------------------------------------------------------------------
// Typing indicator
// ---------------------------------------------------------------------------
.typing-indicator {
  padding: 4px 0;
}

.typing-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  animation: typing-bounce 1.4s infinite ease-in-out;

  &:nth-child(1) { animation-delay: 0s; }
  &:nth-child(2) { animation-delay: 0.2s; }
  &:nth-child(3) { animation-delay: 0.4s; }
}

@keyframes typing-bounce {
  0%, 80%, 100% {
    transform: scale(0.6);
    opacity: 0.4;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
