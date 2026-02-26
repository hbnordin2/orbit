<template>
  <v-card
    variant="flat"
    class="text-center pa-12 empty-state"
    :class="{ 'bg-transparent': transparent }"
  >
    <v-icon
      :icon="icon"
      size="64"
      color="grey-darken-1"
      class="mb-4"
    />
    <h3 class="text-h6 mb-2">{{ title }}</h3>
    <p class="text-body-2 text-grey mb-6" style="max-width: 400px; margin: 0 auto;">
      {{ description }}
    </p>
    <v-btn
      v-if="actionText"
      color="primary"
      variant="flat"
      :prepend-icon="actionIcon"
      @click="$emit('action')"
    >
      {{ actionText }}
    </v-btn>
  </v-card>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  icon?: string
  title: string
  description?: string
  actionText?: string
  actionIcon?: string
  transparent?: boolean
}>(), {
  icon: 'mdi-folder-open-outline',
  description: '',
  actionText: '',
  actionIcon: 'mdi-plus',
  transparent: false,
})

defineEmits<{
  action: []
}>()
</script>

<style scoped lang="scss">
.empty-state {
  border: 2px dashed rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}
</style>
