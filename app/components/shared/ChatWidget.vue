<template>
  <Teleport to="body">
    <div class="chat-widget" :class="{ open: isOpen }">
      <!-- Toggle button -->
      <v-btn
        class="chat-toggle"
        icon
        size="56"
        color="primary"
        elevation="8"
        @click="isOpen = !isOpen"
      >
        <v-icon :icon="isOpen ? 'mdi-close' : 'mdi-chat'" />
        <v-badge
          v-if="!isOpen && unreadCount > 0"
          :content="unreadCount"
          color="error"
          floating
        />
      </v-btn>

      <!-- Chat panel -->
      <Transition name="chat-panel">
        <div v-if="isOpen" class="chat-panel">
          <div class="chat-header pa-3">
            <div class="d-flex align-center ga-2">
              <v-avatar size="32" color="primary">
                <v-icon icon="mdi-robot" size="20" />
              </v-avatar>
              <div>
                <div class="text-subtitle-2 font-weight-medium">Orbit Support</div>
                <div class="text-caption" style="color: #4caf50;">Online</div>
              </div>
            </div>
          </div>

          <div class="chat-messages pa-3" ref="messagesRef">
            <div
              v-for="msg in messages"
              :key="msg.id"
              class="chat-message mb-3"
              :class="msg.isBot ? 'bot' : 'user'"
            >
              <div class="message-bubble pa-2 px-3">
                <p class="text-body-2 mb-0">{{ msg.text }}</p>
                <span class="text-caption" style="opacity: 0.6;">{{ msg.time }}</span>
              </div>
            </div>
          </div>

          <div class="chat-input pa-2">
            <v-text-field
              v-model="inputText"
              placeholder="Type a message..."
              variant="outlined"
              density="compact"
              hide-details
              append-inner-icon="mdi-send"
              @click:append-inner="sendMessage"
              @keyup.enter="sendMessage"
            />
          </div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'

const isOpen = ref(false)
const inputText = ref('')
const unreadCount = ref(2)
const messagesRef = ref<HTMLDivElement>()

interface ChatMessage {
  id: number
  text: string
  isBot: boolean
  time: string
}

const messages = ref<ChatMessage[]>([
  { id: 1, text: 'Hey! Welcome to Orbit. How can I help you today?', isBot: true, time: '2m ago' },
  { id: 2, text: 'Feel free to ask about any features or integrations.', isBot: true, time: '2m ago' },
])

let nextId = 3

function sendMessage() {
  if (!inputText.value.trim()) return

  messages.value.push({
    id: nextId++,
    text: inputText.value,
    isBot: false,
    time: 'now',
  })

  const userMsg = inputText.value
  inputText.value = ''
  unreadCount.value = 0

  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })

  // Simulate bot response
  setTimeout(() => {
    const responses = [
      "That's a great question! Let me look into that for you.",
      "I'd be happy to help with that. Could you share more details?",
      "Sure thing! Our team typically handles that through the Integrations settings page.",
      "I'll connect you with our product team for more details on that.",
    ]
    messages.value.push({
      id: nextId++,
      text: responses[Math.floor(Math.random() * responses.length)],
      isBot: true,
      time: 'now',
    })
    nextTick(() => {
      if (messagesRef.value) {
        messagesRef.value.scrollTop = messagesRef.value.scrollHeight
      }
    })
  }, 1500)
}
</script>

<style scoped lang="scss">
.chat-widget {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 9999;
}

.chat-toggle {
  position: absolute;
  bottom: 0;
  right: 0;
}

.chat-panel {
  position: absolute;
  bottom: 72px;
  right: 0;
  width: 360px;
  height: 480px;
  background: #1e1e2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5);
}

.chat-header {
  background: rgba(99, 102, 241, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
}

.chat-message {
  display: flex;

  &.user {
    justify-content: flex-end;

    .message-bubble {
      background: rgb(99, 102, 241);
      border-radius: 16px 16px 4px 16px;
    }
  }

  &.bot {
    justify-content: flex-start;

    .message-bubble {
      background: rgba(255, 255, 255, 0.08);
      border-radius: 16px 16px 16px 4px;
    }
  }
}

.message-bubble {
  max-width: 80%;
}

.chat-input {
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.chat-panel-enter-active,
.chat-panel-leave-active {
  transition: all 0.25s ease;
}

.chat-panel-enter-from,
.chat-panel-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}
</style>
