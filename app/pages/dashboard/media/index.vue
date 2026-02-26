<template>
  <div class="media-page">
    <!-- ===================================================================== -->
    <!-- Page Header -->
    <!-- ===================================================================== -->
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap ga-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Media Library</h1>
        <p class="text-body-2 text-medium-emphasis">
          {{ filteredMedia.length }} files &bull; {{ formattedTotalSize }}
        </p>
      </div>
      <div class="d-flex ga-2 align-center">
        <v-select
          v-model="sortBy"
          :items="sortOptions"
          label="Sort"
          variant="outlined"
          density="comfortable"
          hide-details
          rounded="lg"
          style="min-width: 150px"
        />
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- Upload Zone -->
    <!-- ===================================================================== -->
    <v-card
      class="upload-zone mb-6 pa-8"
      rounded="xl"
      variant="outlined"
      :class="{ 'upload-zone--active': isDragging }"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
      @click="triggerFileInput"
    >
      <input
        ref="fileInputRef"
        type="file"
        multiple
        accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx"
        class="d-none"
        @change="onFileSelect"
      />
      <div class="d-flex flex-column align-center text-center">
        <v-icon icon="mdi-cloud-upload-outline" size="48" color="primary" class="mb-3" />
        <h3 class="text-subtitle-1 font-weight-bold mb-1">Drop files here or click to upload</h3>
        <p class="text-caption text-medium-emphasis">
          Supports images, videos, and documents (max 50MB)
        </p>
      </div>
      <v-progress-linear
        v-if="uploadProgress > 0 && uploadProgress < 100"
        :model-value="uploadProgress"
        color="primary"
        rounded
        height="6"
        class="mt-4"
      />
      <p v-if="uploadProgress > 0 && uploadProgress < 100" class="text-caption text-center mt-1 text-medium-emphasis">
        Uploading... {{ uploadProgress }}%
      </p>
    </v-card>

    <!-- ===================================================================== -->
    <!-- Filter Bar -->
    <!-- ===================================================================== -->
    <v-card class="filter-bar px-5 py-4 mb-6" rounded="xl" variant="outlined">
      <v-row align="center">
        <v-col cols="12" sm="5">
          <v-chip-group v-model="filterType" selected-class="text-primary" mandatory>
            <v-chip value="all" size="small" filter variant="tonal">All</v-chip>
            <v-chip value="image" size="small" filter variant="tonal">Images</v-chip>
            <v-chip value="video" size="small" filter variant="tonal">Videos</v-chip>
            <v-chip value="document" size="small" filter variant="tonal">Documents</v-chip>
          </v-chip-group>
        </v-col>
        <v-col cols="12" sm="3">
          <v-autocomplete
            v-model="filterCompany"
            :items="companyOptions"
            label="Company"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
            rounded="lg"
          />
        </v-col>
        <v-col cols="6" sm="2">
          <v-text-field
            v-model="dateFrom"
            label="From"
            type="date"
            variant="outlined"
            density="comfortable"
            hide-details
            rounded="lg"
          />
        </v-col>
        <v-col cols="6" sm="2">
          <v-text-field
            v-model="dateTo"
            label="To"
            type="date"
            variant="outlined"
            density="comfortable"
            hide-details
            rounded="lg"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- ===================================================================== -->
    <!-- Media Grid -->
    <!-- ===================================================================== -->
    <v-row v-if="filteredMedia.length > 0">
      <v-col
        v-for="file in filteredMedia"
        :key="file.id"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <v-card
          class="media-card"
          rounded="xl"
          variant="outlined"
          @click="openLightbox(file)"
        >
          <!-- Image Thumbnail -->
          <template v-if="getFileType(file.mimeType) === 'image'">
            <v-img
              :src="file.thumbnailUrl || file.url"
              :aspect-ratio="4 / 3"
              cover
              class="media-thumbnail"
            />
          </template>

          <!-- Video Thumbnail -->
          <template v-else-if="getFileType(file.mimeType) === 'video'">
            <div class="video-thumb-wrapper" style="position: relative">
              <v-img
                :src="file.thumbnailUrl || '/placeholder-video.jpg'"
                :aspect-ratio="4 / 3"
                cover
                class="media-thumbnail"
              />
              <div class="video-play-overlay d-flex align-center justify-center">
                <v-icon icon="mdi-play-circle" size="48" color="white" />
              </div>
              <v-chip
                size="x-small"
                color="black"
                class="video-duration-badge"
              >
                {{ formatDuration(file.durationSeconds) }}
              </v-chip>
            </div>
          </template>

          <!-- Document Icon -->
          <template v-else>
            <div class="doc-preview d-flex align-center justify-center" style="height: 160px">
              <v-icon :icon="getDocIcon(file.mimeType)" size="48" color="primary" />
            </div>
          </template>

          <v-card-text class="pa-3">
            <div class="text-body-2 font-weight-medium text-truncate mb-1">{{ file.originalName }}</div>
            <div class="d-flex align-center justify-space-between">
              <span class="text-caption text-medium-emphasis">{{ formatFileSize(file.sizeBytes) }}</span>
              <span class="text-caption text-medium-emphasis">{{ formatDate(file.createdAt) }}</span>
            </div>
            <v-chip
              v-if="file.companyName"
              size="x-small"
              variant="tonal"
              color="primary"
              class="mt-2"
            >
              {{ file.companyName }}
            </v-chip>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Empty State -->
    <v-card v-else class="pa-12 text-center" rounded="xl" variant="outlined">
      <v-icon icon="mdi-image-off-outline" size="64" color="grey-darken-1" class="mb-4" />
      <h3 class="text-h6 mb-2">No media files found</h3>
      <p class="text-body-2 text-medium-emphasis">Upload files or adjust your filters.</p>
    </v-card>

    <!-- ===================================================================== -->
    <!-- Lightbox Dialog -->
    <!-- ===================================================================== -->
    <v-dialog v-model="lightboxOpen" max-width="900" scrim="black">
      <v-card rounded="xl" v-if="lightboxFile">
        <v-card-title class="d-flex align-center justify-space-between">
          <span class="text-subtitle-1 font-weight-bold text-truncate">{{ lightboxFile.originalName }}</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="lightboxOpen = false" />
        </v-card-title>
        <v-card-text class="pa-0">
          <v-img
            v-if="getFileType(lightboxFile.mimeType) === 'image'"
            :src="lightboxFile.url"
            max-height="600"
            contain
          />
          <video
            v-else-if="getFileType(lightboxFile.mimeType) === 'video'"
            :src="lightboxFile.url"
            controls
            style="width: 100%; max-height: 600px"
          />
          <div v-else class="d-flex flex-column align-center justify-center pa-12">
            <v-icon :icon="getDocIcon(lightboxFile.mimeType)" size="64" color="primary" class="mb-4" />
            <p class="text-body-1">{{ lightboxFile.originalName }}</p>
            <p class="text-caption text-medium-emphasis">{{ formatFileSize(lightboxFile.sizeBytes) }}</p>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import type { MediaFile } from '~/types'

definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'Media Library',
})

// ---------------------------------------------------------------------------
// Extended media item for display
// ---------------------------------------------------------------------------
interface MediaItem extends MediaFile {
  companyName: string | null
  durationSeconds?: number
}

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------
const mediaFiles = ref<MediaItem[]>([
  { id: 'm-1', filename: 'acme-logo-2025.png', originalName: 'acme-logo-2025.png', mimeType: 'image/png', sizeBytes: 245_000, url: 'https://picsum.photos/seed/acme/800/600', thumbnailUrl: 'https://picsum.photos/seed/acme/400/300', companyId: '1', conversationId: null, tags: ['logo'], uploadedBy: 'Sarah Chen', createdAt: '2025-02-18', companyName: 'Acme Corp' },
  { id: 'm-2', filename: 'quarterly-review-recording.mp4', originalName: 'Q4-Review-TokyoAI.mp4', mimeType: 'video/mp4', sizeBytes: 52_400_000, url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', thumbnailUrl: 'https://picsum.photos/seed/video1/400/300', companyId: '4', conversationId: 'conv-2', tags: ['review', 'quarterly'], uploadedBy: 'Alex Kim', createdAt: '2025-02-15', companyName: 'TokyoAI', durationSeconds: 2340 },
  { id: 'm-3', filename: 'product-roadmap-2025.pdf', originalName: 'Product-Roadmap-2025.pdf', mimeType: 'application/pdf', sizeBytes: 1_820_000, url: '/docs/roadmap-2025.pdf', thumbnailUrl: null, companyId: null, conversationId: null, tags: ['roadmap'], uploadedBy: 'Emma Johansson', createdAt: '2025-02-12', companyName: null },
  { id: 'm-4', filename: 'dashboard-screenshot.png', originalName: 'dashboard-screenshot-v2.png', mimeType: 'image/png', sizeBytes: 580_000, url: 'https://picsum.photos/seed/dash/800/600', thumbnailUrl: 'https://picsum.photos/seed/dash/400/300', companyId: null, conversationId: null, tags: ['screenshot'], uploadedBy: 'Jordan Lee', createdAt: '2025-02-10', companyName: null },
  { id: 'm-5', filename: 'onboarding-call-brittech.mp4', originalName: 'Onboarding-BritTech-Jan.mp4', mimeType: 'video/mp4', sizeBytes: 38_900_000, url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', thumbnailUrl: 'https://picsum.photos/seed/video2/400/300', companyId: '2', conversationId: 'conv-3', tags: ['onboarding'], uploadedBy: 'Sarah Chen', createdAt: '2025-01-28', companyName: 'BritTech Ltd', durationSeconds: 1860 },
  { id: 'm-6', filename: 'customer-feedback-summary.docx', originalName: 'Feedback-Summary-Q4.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', sizeBytes: 420_000, url: '/docs/feedback-summary.docx', thumbnailUrl: null, companyId: null, conversationId: null, tags: ['feedback', 'summary'], uploadedBy: 'Marcus Rivera', createdAt: '2025-01-25', companyName: null },
  { id: 'm-7', filename: 'team-photo-offsite.jpg', originalName: 'team-offsite-2025.jpg', mimeType: 'image/jpeg', sizeBytes: 3_200_000, url: 'https://picsum.photos/seed/team/800/600', thumbnailUrl: 'https://picsum.photos/seed/team/400/300', companyId: null, conversationId: null, tags: ['team'], uploadedBy: 'Lisa Wang', createdAt: '2025-01-20', companyName: null },
  { id: 'm-8', filename: 'contract-nycsystems.pdf', originalName: 'Contract-NYC-Systems-2025.pdf', mimeType: 'application/pdf', sizeBytes: 890_000, url: '/docs/contract-nyc.pdf', thumbnailUrl: null, companyId: '8', conversationId: null, tags: ['contract', 'legal'], uploadedBy: 'Alex Kim', createdAt: '2025-01-15', companyName: 'NYC Systems' },
  { id: 'm-9', filename: 'feature-demo-recording.mp4', originalName: 'Feature-Demo-AI-Insights.mp4', mimeType: 'video/mp4', sizeBytes: 28_600_000, url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', thumbnailUrl: 'https://picsum.photos/seed/video3/400/300', companyId: null, conversationId: null, tags: ['demo', 'ai'], uploadedBy: 'Emma Johansson', createdAt: '2025-01-10', companyName: null, durationSeconds: 920 },
  { id: 'm-10', filename: 'health-metrics-export.xlsx', originalName: 'Health-Metrics-Export-Jan.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', sizeBytes: 156_000, url: '/docs/health-metrics.xlsx', thumbnailUrl: null, companyId: null, conversationId: null, tags: ['metrics', 'export'], uploadedBy: 'Tom Baker', createdAt: '2025-01-05', companyName: null },
])

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------
const filterType = ref<string>('all')
const filterCompany = ref<string | null>(null)
const dateFrom = ref('')
const dateTo = ref('')
const sortBy = ref('date-desc')

const sortOptions = [
  { title: 'Newest First', value: 'date-desc' },
  { title: 'Oldest First', value: 'date-asc' },
  { title: 'Name (A-Z)', value: 'name-asc' },
  { title: 'Name (Z-A)', value: 'name-desc' },
  { title: 'Largest First', value: 'size-desc' },
  { title: 'Smallest First', value: 'size-asc' },
]

const companyOptions = computed(() => {
  const names = mediaFiles.value.map((f) => f.companyName).filter(Boolean) as string[]
  return [...new Set(names)].sort()
})

const filteredMedia = computed(() => {
  let result = mediaFiles.value

  if (filterType.value !== 'all') {
    result = result.filter((f) => getFileType(f.mimeType) === filterType.value)
  }

  if (filterCompany.value) {
    result = result.filter((f) => f.companyName === filterCompany.value)
  }

  if (dateFrom.value) {
    result = result.filter((f) => f.createdAt >= dateFrom.value)
  }

  if (dateTo.value) {
    result = result.filter((f) => f.createdAt <= dateTo.value)
  }

  result = [...result].sort((a, b) => {
    switch (sortBy.value) {
      case 'date-asc': return a.createdAt.localeCompare(b.createdAt)
      case 'name-asc': return a.originalName.localeCompare(b.originalName)
      case 'name-desc': return b.originalName.localeCompare(a.originalName)
      case 'size-desc': return b.sizeBytes - a.sizeBytes
      case 'size-asc': return a.sizeBytes - b.sizeBytes
      default: return b.createdAt.localeCompare(a.createdAt)
    }
  })

  return result
})

const formattedTotalSize = computed(() => {
  const total = mediaFiles.value.reduce((sum, f) => sum + f.sizeBytes, 0)
  return formatFileSize(total)
})

// ---------------------------------------------------------------------------
// Upload handling
// ---------------------------------------------------------------------------
const fileInputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const uploadProgress = ref(0)

function triggerFileInput() {
  fileInputRef.value?.click()
}

function onDragEnter() { isDragging.value = true }
function onDragOver() { isDragging.value = true }
function onDragLeave() { isDragging.value = false }

function onDrop(event: DragEvent) {
  isDragging.value = false
  const files = event.dataTransfer?.files
  if (files && files.length > 0) simulateUpload(files)
}

function onFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files && input.files.length > 0) simulateUpload(input.files)
}

function simulateUpload(files: FileList) {
  uploadProgress.value = 0
  const interval = setInterval(() => {
    uploadProgress.value += Math.floor(Math.random() * 15) + 5
    if (uploadProgress.value >= 100) {
      uploadProgress.value = 100
      clearInterval(interval)
      setTimeout(() => {
        for (let i = 0; i < files.length; i++) {
          const file = files[i]
          mediaFiles.value.unshift({
            id: `m-upload-${Date.now()}-${i}`,
            filename: file.name,
            originalName: file.name,
            mimeType: file.type,
            sizeBytes: file.size,
            url: URL.createObjectURL(file),
            thumbnailUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
            companyId: null,
            conversationId: null,
            tags: [],
            uploadedBy: 'You',
            createdAt: new Date().toISOString().slice(0, 10),
            companyName: null,
          })
        }
        uploadProgress.value = 0
      }, 500)
    }
  }, 200)
}

// ---------------------------------------------------------------------------
// Lightbox
// ---------------------------------------------------------------------------
const lightboxOpen = ref(false)
const lightboxFile = ref<MediaItem | null>(null)

function openLightbox(file: MediaItem) {
  lightboxFile.value = file
  lightboxOpen.value = true
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getFileType(mimeType: string): 'image' | 'video' | 'document' {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  return 'document'
}

function getDocIcon(mimeType: string): string {
  if (mimeType.includes('pdf')) return 'mdi-file-pdf-box'
  if (mimeType.includes('word') || mimeType.includes('document')) return 'mdi-file-word-box'
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'mdi-file-excel-box'
  return 'mdi-file-document-outline'
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

function formatDuration(seconds?: number): string {
  if (!seconds) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d, yyyy')
}
</script>

<style lang="scss" scoped>
.media-page {
  max-width: 1400px;
  margin: 0 auto;
}

.upload-zone {
  background: rgba(255, 255, 255, 0.02) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
  border-style: dashed !important;
  cursor: pointer;
  transition: border-color 0.3s ease, background 0.3s ease;

  &:hover,
  &--active {
    border-color: rgba(99, 102, 241, 0.5) !important;
    background: rgba(99, 102, 241, 0.05) !important;
  }
}

.filter-bar {
  background: rgba(255, 255, 255, 0.02) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
}

.media-card {
  background: rgba(255, 255, 255, 0.02) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
  cursor: pointer;
  transition: border-color 0.3s ease, transform 0.2s ease;
  overflow: hidden;

  &:hover {
    border-color: rgba(99, 102, 241, 0.4) !important;
    transform: translateY(-2px);
  }
}

.video-play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  transition: background 0.2s ease;
}

.video-duration-badge {
  position: absolute;
  bottom: 8px;
  right: 8px;
}

.doc-preview {
  background: rgba(99, 102, 241, 0.05);
}
</style>
