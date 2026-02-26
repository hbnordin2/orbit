<template>
  <div class="loading-skeleton">
    <v-skeleton-loader
      v-for="n in count"
      :key="n"
      :type="type"
      class="mb-4"
    />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  type?: string
  count?: number
}>(), {
  type: 'card',
  count: 3,
})
</script>
