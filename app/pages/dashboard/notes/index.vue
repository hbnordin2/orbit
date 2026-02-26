<template>
  <div class="notes-page" :class="{ 'notes-page--fullscreen': isFullscreen }">
    <!-- ===================================================================== -->
    <!-- Split View -->
    <!-- ===================================================================== -->
    <div class="notes-layout">
      <!-- Left Panel: Note List -->
      <div v-show="!isFullscreen" class="notes-sidebar">
        <div class="sidebar-header pa-4">
          <div class="d-flex align-center justify-space-between mb-3">
            <h1 class="text-h6 font-weight-bold">Notes</h1>
            <v-btn
              color="primary"
              variant="tonal"
              size="small"
              icon="mdi-plus"
              @click="createNewNote"
            />
          </div>

          <!-- Search -->
          <v-text-field
            v-model="searchQuery"
            placeholder="Search notes..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
            rounded="lg"
            class="mb-3"
          />

          <!-- Sort -->
          <div class="d-flex align-center ga-2">
            <span class="text-caption text-medium-emphasis">Sort:</span>
            <v-chip-group v-model="sortBy" mandatory selected-class="text-primary" density="compact">
              <v-chip value="updatedAt" size="x-small" filter variant="outlined">Date</v-chip>
              <v-chip value="title" size="x-small" filter variant="outlined">Title</v-chip>
              <v-chip value="pinned" size="x-small" filter variant="outlined">Pinned</v-chip>
            </v-chip-group>
          </div>
        </div>

        <!-- Note Cards -->
        <div class="notes-list">
          <div
            v-for="note in sortedNotes"
            :key="note.id"
            class="note-item pa-4 mx-2 mb-2 rounded-lg"
            :class="{ 'note-item--active': selectedNoteId === note.id }"
            @click="selectNote(note.id)"
          >
            <div class="d-flex align-center justify-space-between mb-1">
              <span class="text-body-2 font-weight-bold text-truncate" style="max-width: 180px">
                {{ note.title || 'Untitled Note' }}
              </span>
              <v-icon
                v-if="note.isPinned"
                icon="mdi-pin"
                size="14"
                color="amber"
              />
            </div>
            <p class="text-caption text-medium-emphasis note-preview">
              {{ getPreview(note.contentMarkdown) }}
            </p>
            <div class="d-flex align-center justify-space-between mt-2">
              <div class="d-flex ga-1">
                <v-chip
                  v-for="tag in note.tags.slice(0, 2)"
                  :key="tag"
                  size="x-small"
                  variant="tonal"
                  color="primary"
                >
                  {{ tag }}
                </v-chip>
              </div>
              <span class="text-caption text-medium-emphasis">
                {{ formatDate(note.updatedAt) }}
              </span>
            </div>
          </div>

          <div v-if="sortedNotes.length === 0" class="text-center pa-8">
            <v-icon icon="mdi-note-outline" size="48" color="grey-darken-1" />
            <p class="text-body-2 text-medium-emphasis mt-2">No notes found</p>
          </div>
        </div>
      </div>

      <!-- Right Panel: Editor -->
      <div class="notes-editor">
        <template v-if="selectedNote">
          <!-- Editor Toolbar -->
          <div class="editor-toolbar px-4 py-3 d-flex align-center justify-space-between flex-wrap ga-3">
            <div class="d-flex align-center ga-3 flex-wrap">
              <!-- Formatting buttons -->
              <v-btn-group density="comfortable" variant="outlined" divided>
                <v-btn @click="execCommand('toggleHeading', { level: 1 })">H1</v-btn>
                <v-btn @click="execCommand('toggleHeading', { level: 2 })">H2</v-btn>
                <v-btn @click="execCommand('toggleHeading', { level: 3 })">H3</v-btn>
              </v-btn-group>

              <v-btn-group density="comfortable" variant="outlined" divided>
                <v-btn icon="mdi-format-bold" @click="execCommand('toggleBold')" />
                <v-btn icon="mdi-format-italic" @click="execCommand('toggleItalic')" />
                <v-btn icon="mdi-format-strikethrough" @click="execCommand('toggleStrike')" />
              </v-btn-group>

              <v-btn-group density="comfortable" variant="outlined" divided>
                <v-btn icon="mdi-format-list-bulleted" @click="execCommand('toggleBulletList')" />
                <v-btn icon="mdi-format-list-numbered" @click="execCommand('toggleOrderedList')" />
              </v-btn-group>

              <v-btn-group density="comfortable" variant="outlined" divided>
                <v-btn icon="mdi-format-quote-close" @click="execCommand('toggleBlockquote')" />
                <v-btn icon="mdi-code-tags" @click="execCommand('toggleCodeBlock')" />
              </v-btn-group>

              <v-btn-group density="comfortable" variant="outlined" divided>
                <v-btn icon="mdi-image-outline" @click="insertImage" />
                <v-btn icon="mdi-link-variant" @click="insertLink" />
              </v-btn-group>

              <!-- Markdown toggle -->
              <v-btn
                :icon="isMarkdownMode ? 'mdi-eye-outline' : 'mdi-language-markdown-outline'"
                variant="outlined"
                :color="isMarkdownMode ? 'primary' : 'grey'"
                @click="isMarkdownMode = !isMarkdownMode"
              />
            </div>

            <div class="d-flex align-center ga-2">
              <!-- Save indicator -->
              <v-chip
                v-if="saveStatus"
                size="x-small"
                :color="saveStatus === 'saved' ? 'success' : 'grey'"
                variant="tonal"
              >
                <v-icon
                  :icon="saveStatus === 'saved' ? 'mdi-check' : 'mdi-loading'"
                  size="12"
                  start
                  :class="{ 'spin-icon': saveStatus === 'saving' }"
                />
                {{ saveStatus === 'saved' ? 'Saved' : 'Saving...' }}
              </v-chip>

              <!-- Pin -->
              <v-btn
                :icon="selectedNote.isPinned ? 'mdi-pin' : 'mdi-pin-outline'"
                :color="selectedNote.isPinned ? 'amber' : 'grey'"
                variant="text"
                size="small"
                @click="togglePin"
              />

              <!-- Fullscreen -->
              <v-btn
                :icon="isFullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen'"
                variant="text"
                size="small"
                @click="isFullscreen = !isFullscreen"
              />

              <!-- Delete -->
              <v-btn
                icon="mdi-delete-outline"
                variant="text"
                size="small"
                color="error"
                @click="deleteNote"
              />
            </div>
          </div>

          <v-divider />

          <!-- Title Field -->
          <div class="pa-4 pb-0">
            <v-text-field
              v-model="selectedNote.title"
              placeholder="Note title..."
              variant="plain"
              density="compact"
              hide-details
              class="note-title-field text-h5 font-weight-bold"
              @input="scheduleAutoSave"
            />
          </div>

          <!-- Meta Bar -->
          <div class="pa-4 pt-2 pb-0 d-flex align-center ga-4 flex-wrap">
            <v-autocomplete
              v-model="selectedNote.companyId"
              :items="companyOptions"
              item-title="name"
              item-value="id"
              label="Company"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              rounded="lg"
              style="max-width: 220px"
            />
            <v-combobox
              v-model="selectedNote.tags"
              label="Tags"
              variant="outlined"
              density="compact"
              hide-details
              multiple
              chips
              closable-chips
              rounded="lg"
              style="max-width: 300px"
              @update:model-value="scheduleAutoSave"
            />
            <div class="text-caption text-medium-emphasis">
              Created: {{ formatDate(selectedNote.createdAt) }}
              &bull; Updated: {{ formatDate(selectedNote.updatedAt) }}
            </div>
          </div>

          <v-divider class="mt-4" />

          <!-- Editor Content -->
          <div class="editor-content pa-4">
            <template v-if="isMarkdownMode">
              <v-textarea
                v-model="selectedNote.contentMarkdown"
                variant="plain"
                auto-grow
                hide-details
                class="markdown-textarea"
                placeholder="Write in markdown..."
                @input="scheduleAutoSave"
              />
            </template>
            <template v-else>
              <div
                ref="editorRef"
                class="tiptap-editor"
                @input="scheduleAutoSave"
              >
                <!-- Tiptap editor renders here -->
                <div
                  v-if="!editor"
                  class="editor-placeholder text-body-1 text-medium-emphasis"
                >
                  Start writing... Use @ to mention a company.
                </div>
                <editor-content v-if="editor" :editor="editor" />
              </div>
            </template>
          </div>
        </template>

        <!-- Empty State -->
        <div v-else class="empty-editor d-flex flex-column align-center justify-center fill-height">
          <v-icon icon="mdi-note-edit-outline" size="72" color="grey-darken-2" class="mb-4" />
          <h2 class="text-h6 text-medium-emphasis mb-2">Select a note to edit</h2>
          <p class="text-body-2 text-medium-emphasis mb-4">
            Or create a new one to get started.
          </p>
          <v-btn
            color="primary"
            variant="tonal"
            prepend-icon="mdi-plus"
            @click="createNewNote"
          >
            New Note
          </v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import ImageExtension from '@tiptap/extension-image'
import LinkExtension from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import type { Note, Company } from '~/types'

definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'Notes',
})

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const searchQuery = ref('')
const sortBy = ref<string>('updatedAt')
const selectedNoteId = ref<string | null>(null)
const isFullscreen = ref(false)
const isMarkdownMode = ref(false)
const saveStatus = ref<'saving' | 'saved' | null>(null)
const editorRef = ref<HTMLElement | null>(null)

// ---------------------------------------------------------------------------
// Company options
// ---------------------------------------------------------------------------
const companyOptions = ref<Pick<Company, 'id' | 'name'>[]>([
  { id: '1', name: 'Acme Corp' },
  { id: '2', name: 'BritTech Ltd' },
  { id: '3', name: 'ParisData' },
  { id: '4', name: 'TokyoAI' },
  { id: '5', name: 'SGFinance' },
  { id: '6', name: 'NYC Systems' },
])

// ---------------------------------------------------------------------------
// Sample notes
// ---------------------------------------------------------------------------
const notes = ref<Note[]>([
  { id: 'n-1', title: 'Acme Corp Expansion Strategy', contentHtml: '<h2>Expansion Opportunity</h2><p>Acme Corp is looking to expand to 3 additional teams. Budget approval expected Q2.</p><ul><li>Product team — 20 seats</li><li>London office — 15 seats</li><li>Tokyo office — 10 seats</li></ul><blockquote><p>They mentioned wanting Salesforce integration before committing.</p></blockquote>', contentMarkdown: '## Expansion Opportunity\n\nAcme Corp is looking to expand to 3 additional teams. Budget approval expected Q2.\n\n- Product team — 20 seats\n- London office — 15 seats\n- Tokyo office — 10 seats\n\n> They mentioned wanting Salesforce integration before committing.', companyId: '1', company: null, contactId: null, contact: null, authorName: 'Sarah Chen', tags: ['expansion', 'upsell', 'enterprise'], isPinned: true, createdAt: '2025-02-18', updatedAt: '2025-02-22' },
  { id: 'n-2', title: 'Technical Requirements for SSO', contentHtml: '<p>Customer requires SAML SSO with Okta integration.</p>', contentMarkdown: '# SSO Requirements\n\nCustomer requires SAML SSO with Okta integration. Need to scope the work for Q2.\n\n## Requirements\n- SAML 2.0 support\n- Okta as IdP\n- Azure AD fallback\n- Just-in-time provisioning\n- Group mapping for roles', companyId: '1', company: null, contactId: null, contact: null, authorName: 'Alex Kim', tags: ['technical', 'sso', 'security'], isPinned: false, createdAt: '2025-02-05', updatedAt: '2025-02-15' },
  { id: 'n-3', title: 'ParisData Localization Needs', contentHtml: '<p>ParisData needs full French localization before upgrading.</p>', contentMarkdown: '# ParisData Localization\n\nThe team in Paris requires full French localization before they can upgrade from Starter to Pro.\n\n## Key Areas\n1. Dashboard UI\n2. Email notifications\n3. Report exports\n4. Help documentation\n\n**Timeline**: They need this by end of Q1 2025.', companyId: '3', company: null, contactId: null, contact: null, authorName: 'Emma Johansson', tags: ['i18n', 'french', 'localization'], isPinned: false, createdAt: '2025-01-28', updatedAt: '2025-02-10' },
  { id: 'n-4', title: 'Competitive Analysis: Dovetail', contentHtml: '<p>Notes from competitive analysis session.</p>', contentMarkdown: '# Competitive Analysis: Dovetail\n\n## Strengths\n- Strong research repository\n- Good video analysis tools\n- Established brand\n\n## Weaknesses\n- No CRM integration\n- Limited AI features\n- Expensive for small teams\n\n## Our Differentiators\n- Globe visualization\n- Real-time health scoring\n- AI-powered insights chat\n- Tighter CRM integration', companyId: null, company: null, contactId: null, contact: null, authorName: 'Sarah Chen', tags: ['competitive', 'strategy'], isPinned: true, createdAt: '2025-01-15', updatedAt: '2025-02-01' },
  { id: 'n-5', title: 'Weekly Standup Notes - Feb 17', contentHtml: '<p>Weekly standup summary.</p>', contentMarkdown: '# Weekly Standup - Feb 17, 2025\n\n## Updates\n- **Sarah**: Closed renewal with NYC Systems (2-year deal)\n- **Alex**: SSO implementation at 80%, targeting Feb 28 release\n- **Jordan**: Onboarded DubaiCloud, very positive first impression\n- **Emma**: French localization 60% complete\n\n## Blockers\n- API rate limiting needs review for enterprise tier\n- Design handoff for mobile mockups delayed\n\n## Action Items\n- [ ] Schedule TokyoAI expansion call\n- [ ] Review SGFinance churn risk assessment\n- [x] Send BritTech the integration docs', companyId: null, company: null, contactId: null, contact: null, authorName: 'Sarah Chen', tags: ['standup', 'weekly'], isPinned: false, createdAt: '2025-02-17', updatedAt: '2025-02-17' },
])

// ---------------------------------------------------------------------------
// Filtered & sorted notes
// ---------------------------------------------------------------------------
const sortedNotes = computed(() => {
  let result = [...notes.value]

  if (searchQuery.value?.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.contentMarkdown.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q)),
    )
  }

  if (sortBy.value === 'pinned') {
    result.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })
  } else if (sortBy.value === 'title') {
    result.sort((a, b) => a.title.localeCompare(b.title))
  } else {
    result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }

  return result
})

// ---------------------------------------------------------------------------
// Selected note
// ---------------------------------------------------------------------------
const selectedNote = computed(() => {
  if (!selectedNoteId.value) return null
  return notes.value.find((n) => n.id === selectedNoteId.value) || null
})

function selectNote(id: string) {
  selectedNoteId.value = id
  isMarkdownMode.value = false

  // Update editor content
  if (editor.value && selectedNote.value) {
    editor.value.commands.setContent(selectedNote.value.contentHtml)
  }
}

// ---------------------------------------------------------------------------
// Tiptap Editor
// ---------------------------------------------------------------------------
const editor = useEditor({
  extensions: [
    StarterKit,
    ImageExtension,
    LinkExtension.configure({ openOnClick: false }),
    Placeholder.configure({ placeholder: 'Start writing... Use @ to mention a company.' }),
  ],
  content: '',
  onUpdate: ({ editor: ed }) => {
    if (selectedNote.value) {
      selectedNote.value.contentHtml = ed.getHTML()
      scheduleAutoSave()
    }
  },
})

// Update editor when note changes
watch(selectedNoteId, (newId) => {
  if (newId && editor.value) {
    const note = notes.value.find((n) => n.id === newId)
    if (note) {
      editor.value.commands.setContent(note.contentHtml)
    }
  }
})

function execCommand(command: string, attrs?: Record<string, unknown>) {
  if (!editor.value) return
  const chain = editor.value.chain().focus()
  if (attrs) {
    ;(chain as Record<string, CallableFunction>)[command](attrs).run()
  } else {
    ;(chain as Record<string, CallableFunction>)[command]().run()
  }
}

function insertImage() {
  const url = prompt('Enter image URL:')
  if (url && editor.value) {
    editor.value.chain().focus().setImage({ src: url }).run()
  }
}

function insertLink() {
  const url = prompt('Enter link URL:')
  if (url && editor.value) {
    editor.value.chain().focus().setLink({ href: url }).run()
  }
}

// ---------------------------------------------------------------------------
// Auto-save
// ---------------------------------------------------------------------------
let autoSaveTimer: ReturnType<typeof setTimeout> | null = null

function scheduleAutoSave() {
  if (autoSaveTimer) clearTimeout(autoSaveTimer)
  saveStatus.value = 'saving'

  autoSaveTimer = setTimeout(() => {
    // Simulated save
    if (selectedNote.value) {
      selectedNote.value.updatedAt = new Date().toISOString()
    }
    saveStatus.value = 'saved'
    setTimeout(() => {
      saveStatus.value = null
    }, 2000)
  }, 2000)
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------
function createNewNote() {
  const newNote: Note = {
    id: `n-${Date.now()}`,
    title: '',
    contentHtml: '',
    contentMarkdown: '',
    companyId: null,
    company: null,
    contactId: null,
    contact: null,
    authorName: 'Current User',
    tags: [],
    isPinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  notes.value.unshift(newNote)
  selectNote(newNote.id)
}

function togglePin() {
  if (selectedNote.value) {
    selectedNote.value.isPinned = !selectedNote.value.isPinned
    scheduleAutoSave()
  }
}

function deleteNote() {
  if (!selectedNote.value) return
  const idx = notes.value.findIndex((n) => n.id === selectedNote.value!.id)
  if (idx >= 0) {
    notes.value.splice(idx, 1)
    selectedNoteId.value = notes.value[0]?.id || null
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getPreview(markdown: string): string {
  const stripped = markdown.replace(/[#*_`>\[\]\-\(\)]/g, '').replace(/\n/g, ' ')
  return stripped.length > 100 ? stripped.slice(0, 100) + '...' : stripped
}

function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d, yyyy')
}
</script>

<style lang="scss" scoped>
.notes-page {
  height: calc(100vh - 100px);
  max-height: calc(100vh - 100px);

  &--fullscreen {
    .notes-editor {
      width: 100%;
    }
  }
}

.notes-layout {
  display: flex;
  height: 100%;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.02);
}

// ---------------------------------------------------------------------------
// Sidebar
// ---------------------------------------------------------------------------
.notes-sidebar {
  width: 320px;
  min-width: 320px;
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.notes-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.note-item {
  cursor: pointer;
  border: 1px solid transparent;
  transition: background 0.2s ease, border-color 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.03);
  }

  &--active {
    background: rgba(54, 162, 239, 0.08) !important;
    border-color: rgba(54, 162, 239, 0.25) !important;
  }
}

.note-preview {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------
.notes-editor {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.editor-toolbar {
  background: rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
  min-height: 52px;
  padding: 12px 16px;
}

.note-title-field {
  :deep(input) {
    font-size: 1.4rem;
    font-weight: 700;
  }
}

.editor-content {
  flex: 1;
  overflow-y: auto;
}

.tiptap-editor {
  min-height: 400px;

  :deep(.tiptap) {
    outline: none;
    min-height: 400px;

    h1, h2, h3 {
      margin-top: 1em;
      margin-bottom: 0.5em;
      font-weight: 700;
    }

    h1 { font-size: 1.6rem; }
    h2 { font-size: 1.3rem; }
    h3 { font-size: 1.1rem; }

    p {
      margin-bottom: 0.75em;
      line-height: 1.7;
    }

    ul, ol {
      padding-left: 1.5em;
      margin-bottom: 1em;
    }

    blockquote {
      border-left: 3px solid rgba(99, 102, 241, 0.5);
      padding-left: 1em;
      margin: 1em 0;
      color: rgba(255, 255, 255, 0.6);
      font-style: italic;
    }

    pre {
      background: rgba(0, 0, 0, 0.3);
      border-radius: 8px;
      padding: 1em;
      margin: 1em 0;
      overflow-x: auto;
    }

    code {
      background: rgba(99, 102, 241, 0.15);
      border-radius: 3px;
      padding: 0.1em 0.3em;
      font-size: 0.9em;
    }

    img {
      max-width: 100%;
      border-radius: 8px;
    }

    a {
      color: #818cf8;
      text-decoration: underline;
    }
  }

  :deep(.ProseMirror-focused) {
    outline: none;
  }

  :deep(p.is-editor-empty:first-child::before) {
    color: rgba(255, 255, 255, 0.3);
    content: attr(data-placeholder);
    float: left;
    height: 0;
    pointer-events: none;
  }
}

.markdown-textarea {
  :deep(textarea) {
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 0.9rem;
    line-height: 1.7;
  }
}

.empty-editor {
  min-height: 400px;
}

.spin-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

// ---------------------------------------------------------------------------
// Responsive
// ---------------------------------------------------------------------------
@media (max-width: 768px) {
  .notes-sidebar {
    width: 100%;
    min-width: 100%;
  }

  .notes-layout {
    flex-direction: column;
    height: auto;
  }
}
</style>
