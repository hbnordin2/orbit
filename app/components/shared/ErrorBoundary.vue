<template>
  <v-alert
    v-if="error"
    type="error"
    variant="tonal"
    closable
    class="mb-4"
    @click:close="retry"
  >
    <v-alert-title>Something went wrong</v-alert-title>
    <p class="text-body-2 mt-1">{{ error.message || 'An unexpected error occurred.' }}</p>
    <template #append>
      <v-btn
        variant="outlined"
        size="small"
        @click="retry"
      >
        Retry
      </v-btn>
    </template>
  </v-alert>
  <slot v-else />
</template>

<script setup lang="ts">
const props = defineProps<{
  error?: Error | null
}>()

const emit = defineEmits<{
  retry: []
}>()

function retry() {
  emit('retry')
}
</script>
