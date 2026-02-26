<template>
  <v-card variant="flat" class="quote-carousel pa-4">
    <v-card-title class="d-flex justify-space-between align-center px-0 pt-0 pb-3">
      <span class="text-subtitle-1 font-weight-bold">Customer Voices</span>
      <div class="d-flex ga-1">
        <v-btn icon="mdi-chevron-left" size="small" variant="text" @click="prev" :disabled="currentIndex === 0" />
        <v-btn icon="mdi-chevron-right" size="small" variant="text" @click="next" :disabled="currentIndex >= quotes.length - 1" />
      </div>
    </v-card-title>

    <div class="quote-viewport">
      <Transition :name="slideDirection">
        <div :key="currentIndex" class="quote-slide">
          <template v-if="currentQuote">
            <v-icon icon="mdi-format-quote-open" size="32" color="primary" class="mb-2" />
            <p class="text-body-1 font-italic mb-4" style="line-height: 1.6;">
              "{{ currentQuote.quoteText }}"
            </p>
            <div class="d-flex align-center justify-space-between">
              <div class="d-flex align-center ga-3">
                <v-avatar size="36" :image="currentQuote.companyLogoUrl" />
                <div>
                  <div class="text-subtitle-2">{{ currentQuote.speakerName }}</div>
                  <div class="text-caption text-grey">{{ currentQuote.companyName }}</div>
                </div>
              </div>
              <v-chip
                :color="sentimentColor(currentQuote.sentiment)"
                size="small"
                variant="tonal"
              >
                {{ sentimentLabel(currentQuote.sentiment) }}
              </v-chip>
            </div>
          </template>
        </div>
      </Transition>
    </div>

    <div class="d-flex justify-center ga-1 mt-3">
      <div
        v-for="(_, i) in quotes"
        :key="i"
        class="dot"
        :class="{ active: i === currentIndex }"
        @click="currentIndex = i"
      />
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface QuoteDisplay {
  id: number
  quoteText: string
  speakerName: string
  companyName: string
  companyLogoUrl: string
  sentiment: string
  timestampSeconds: number
}

const props = defineProps<{
  quotes: QuoteDisplay[]
}>()

const currentIndex = ref(0)
const slideDirection = ref('slide-left')

const currentQuote = computed(() => props.quotes[currentIndex.value])

function next() {
  if (currentIndex.value < props.quotes.length - 1) {
    slideDirection.value = 'slide-left'
    currentIndex.value++
  }
}

function prev() {
  if (currentIndex.value > 0) {
    slideDirection.value = 'slide-right'
    currentIndex.value--
  }
}

function sentimentColor(sentiment: string): string {
  if (sentiment === 'positive') return 'success'
  if (sentiment === 'negative') return 'error'
  return 'grey'
}

function sentimentLabel(sentiment: string): string {
  return sentiment.charAt(0).toUpperCase() + sentiment.slice(1)
}

// Auto-advance every 8 seconds
let interval: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  interval = setInterval(() => {
    if (currentIndex.value < props.quotes.length - 1) {
      slideDirection.value = 'slide-left'
      currentIndex.value++
    } else {
      currentIndex.value = 0
    }
  }, 8000)
})

onUnmounted(() => {
  if (interval) clearInterval(interval)
})
</script>

<style scoped lang="scss">
.quote-carousel {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
}

.quote-viewport {
  position: relative;
  overflow: hidden;
  min-height: 180px;
}

.quote-slide {
  width: 100%;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;

  &.active {
    background: rgb(var(--v-theme-primary));
    width: 20px;
    border-radius: 4px;
  }
}

.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.3s ease;
}

.slide-left-enter-from { opacity: 0; transform: translateX(30px); }
.slide-left-leave-to { opacity: 0; transform: translateX(-30px); }
.slide-right-enter-from { opacity: 0; transform: translateX(-30px); }
.slide-right-leave-to { opacity: 0; transform: translateX(30px); }
</style>
