<template>
  <v-chip
    :color="color"
    :variant="variant"
    :size="size"
    :prepend-icon="icon"
  >
    {{ label }}
  </v-chip>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  score?: number
  sentiment?: string
  size?: 'x-small' | 'small' | 'default'
  variant?: 'flat' | 'tonal' | 'outlined'
}>(), {
  score: 0,
  sentiment: '',
  size: 'small',
  variant: 'tonal',
})

const derivedSentiment = computed(() => {
  if (props.sentiment) return props.sentiment
  if (props.score > 0.3) return 'positive'
  if (props.score < -0.3) return 'negative'
  return 'neutral'
})

const color = computed(() => {
  switch (derivedSentiment.value) {
    case 'positive': return 'success'
    case 'negative': return 'error'
    default: return 'grey'
  }
})

const icon = computed(() => {
  switch (derivedSentiment.value) {
    case 'positive': return 'mdi-emoticon-happy-outline'
    case 'negative': return 'mdi-emoticon-sad-outline'
    default: return 'mdi-emoticon-neutral-outline'
  }
})

const label = computed(() => {
  const s = derivedSentiment.value
  return s.charAt(0).toUpperCase() + s.slice(1)
})
</script>
