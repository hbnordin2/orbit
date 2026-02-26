<template>
  <div
    class="upload-zone"
    :class="{ 'drag-over': isDragging, 'uploading': isUploading }"
    @dragenter.prevent="isDragging = true"
    @dragover.prevent="isDragging = true"
    @dragleave.prevent="isDragging = false"
    @drop.prevent="handleDrop"
    @click="triggerFileInput"
  >
    <input
      ref="fileInputRef"
      type="file"
      multiple
      :accept="acceptTypes"
      style="display: none;"
      @change="handleFileSelect"
    />

    <div class="upload-content text-center pa-8">
      <v-icon
        :icon="isUploading ? 'mdi-loading mdi-spin' : 'mdi-cloud-upload-outline'"
        size="48"
        :color="isDragging ? 'primary' : 'grey'"
        class="mb-3"
      />
      <h4 class="text-subtitle-1 mb-1">
        {{ isUploading ? 'Uploading...' : 'Drop files here or click to upload' }}
      </h4>
      <p class="text-caption text-grey mb-0">
        Images, videos, and documents up to 50MB
      </p>

      <v-progress-linear
        v-if="isUploading"
        :model-value="uploadProgress"
        color="primary"
        class="mt-4"
        rounded
        height="6"
      />
    </div>

    <!-- Preview queue -->
    <div v-if="fileQueue.length" class="file-queue pa-3 pt-0">
      <v-divider class="mb-3" />
      <div class="d-flex flex-wrap ga-2">
        <v-chip
          v-for="file in fileQueue"
          :key="file.name"
          closable
          size="small"
          :prepend-icon="fileIcon(file.type)"
          @click:close="removeFromQueue(file)"
        >
          {{ file.name }} ({{ formatSize(file.size) }})
        </v-chip>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  acceptTypes?: string
  maxSize?: number
}>(), {
  acceptTypes: 'image/*,video/*,.pdf,.doc,.docx',
  maxSize: 50 * 1024 * 1024, // 50MB
})

const emit = defineEmits<{
  upload: [files: File[]]
}>()

const isDragging = ref(false)
const isUploading = ref(false)
const uploadProgress = ref(0)
const fileQueue = ref<File[]>([])
const fileInputRef = ref<HTMLInputElement>()

function triggerFileInput() {
  fileInputRef.value?.click()
}

function handleDrop(e: DragEvent) {
  isDragging.value = false
  const files = Array.from(e.dataTransfer?.files || [])
  addFiles(files)
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const files = Array.from(input.files || [])
  addFiles(files)
  input.value = ''
}

function addFiles(files: File[]) {
  const valid = files.filter(f => f.size <= props.maxSize)
  fileQueue.value.push(...valid)
  simulateUpload(valid)
}

function removeFromQueue(file: File) {
  fileQueue.value = fileQueue.value.filter(f => f !== file)
}

async function simulateUpload(files: File[]) {
  isUploading.value = true
  uploadProgress.value = 0

  // Simulate upload progress
  for (let i = 0; i <= 100; i += 10) {
    await new Promise(r => setTimeout(r, 200))
    uploadProgress.value = i
  }

  emit('upload', files)
  isUploading.value = false
  fileQueue.value = []
}

function fileIcon(type: string): string {
  if (type.startsWith('image/')) return 'mdi-image'
  if (type.startsWith('video/')) return 'mdi-video'
  if (type.includes('pdf')) return 'mdi-file-pdf-box'
  return 'mdi-file-document'
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}
</script>

<style scoped lang="scss">
.upload-zone {
  border: 2px dashed rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(255, 255, 255, 0.02);

  &:hover {
    border-color: rgba(99, 102, 241, 0.4);
    background: rgba(99, 102, 241, 0.04);
  }

  &.drag-over {
    border-color: rgb(99, 102, 241);
    background: rgba(99, 102, 241, 0.08);
    transform: scale(1.01);
  }

  &.uploading {
    pointer-events: none;
    opacity: 0.8;
  }
}
</style>
