<template>
  <div class="chat-msg" :class="role">
    <v-avatar
      v-if="role === 'assistant'"
      size="32"
      color="primary"
      class="mr-3 mt-1 flex-shrink-0"
    >
      <v-icon icon="mdi-brain" size="18" />
    </v-avatar>

    <div class="message-content flex-grow-1">
      <!-- User message -->
      <div v-if="role === 'user'" class="user-bubble pa-3 px-4">
        <p class="text-body-2 mb-0">{{ content }}</p>
      </div>

      <!-- AI message with markdown -->
      <div v-else class="ai-response">
        <div
          class="markdown-body text-body-2"
          v-html="sanitizedHtml"
        />

        <!-- Source citations -->
        <div v-if="citations.length" class="citations mt-3">
          <div class="text-caption text-grey-lighten-1 mb-1">Sources:</div>
          <div class="d-flex flex-wrap ga-1">
            <v-chip
              v-for="cite in citations"
              :key="cite.id"
              size="x-small"
              variant="outlined"
              :prepend-icon="cite.type === 'conversation' ? 'mdi-chat' : 'mdi-note'"
              :to="cite.link"
            >
              {{ cite.title }}
            </v-chip>
          </div>
        </div>

        <!-- Actions -->
        <div class="d-flex ga-1 mt-2">
          <v-btn
            icon="mdi-content-copy"
            size="x-small"
            variant="text"
            @click="copyToClipboard"
          />
          <v-btn
            icon="mdi-bookmark-outline"
            size="x-small"
            variant="text"
            @click="$emit('save')"
          />
        </div>
      </div>
    </div>

    <v-avatar
      v-if="role === 'user'"
      size="32"
      color="grey-darken-3"
      class="ml-3 mt-1 flex-shrink-0"
    >
      <v-icon icon="mdi-account" size="18" />
    </v-avatar>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'

interface Citation {
  id: number
  type: 'conversation' | 'note'
  title: string
  link: string
}

const props = withDefaults(defineProps<{
  role: 'user' | 'assistant'
  content: string
  citations?: Citation[]
  isStreaming?: boolean
}>(), {
  citations: () => [],
  isStreaming: false,
})

defineEmits<{
  save: []
}>()

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
})

const sanitizedHtml = computed(() => {
  const raw = md.render(props.content)
  return DOMPurify.sanitize(raw)
})

function copyToClipboard() {
  navigator.clipboard.writeText(props.content)
}
</script>

<style scoped lang="scss">
.chat-msg {
  display: flex;
  margin-bottom: 16px;

  &.user {
    justify-content: flex-end;
  }

  &.assistant {
    justify-content: flex-start;
  }
}

.user-bubble {
  background: rgba(99, 102, 241, 0.15);
  border-radius: 16px 16px 4px 16px;
  max-width: 70%;
}

.ai-response {
  max-width: 85%;
}

.markdown-body {
  line-height: 1.7;

  :deep(h1), :deep(h2), :deep(h3) {
    margin-top: 0.5em;
    margin-bottom: 0.25em;
    font-weight: 600;
  }

  :deep(ul), :deep(ol) {
    padding-left: 1.5rem;
    margin: 0.5em 0;
  }

  :deep(li) {
    margin: 0.25em 0;
  }

  :deep(code) {
    background: rgba(99, 102, 241, 0.15);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.875em;
  }

  :deep(pre) {
    background: rgba(0, 0, 0, 0.3);
    border-radius: 8px;
    padding: 12px;
    overflow-x: auto;
    margin: 0.5em 0;
  }

  :deep(blockquote) {
    border-left: 3px solid rgba(99, 102, 241, 0.5);
    padding-left: 1rem;
    color: rgba(255, 255, 255, 0.6);
    margin: 0.5em 0;
  }

  :deep(strong) {
    color: #fff;
    font-weight: 600;
  }
}

.citations {
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}
</style>
