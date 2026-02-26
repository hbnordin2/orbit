<template>
  <div class="tiptap-editor" :class="{ 'fullscreen': isFullscreen }">
    <!-- Toolbar -->
    <div v-if="editor" class="editor-toolbar d-flex align-center flex-wrap ga-1 pa-2">
      <v-btn-group density="compact" variant="text">
        <v-btn
          icon="mdi-format-bold"
          size="small"
          :color="editor.isActive('bold') ? 'primary' : ''"
          @click="editor.chain().focus().toggleBold().run()"
        />
        <v-btn
          icon="mdi-format-italic"
          size="small"
          :color="editor.isActive('italic') ? 'primary' : ''"
          @click="editor.chain().focus().toggleItalic().run()"
        />
        <v-btn
          icon="mdi-format-strikethrough"
          size="small"
          :color="editor.isActive('strike') ? 'primary' : ''"
          @click="editor.chain().focus().toggleStrike().run()"
        />
      </v-btn-group>

      <v-divider vertical class="mx-1" />

      <v-btn-group density="compact" variant="text">
        <v-btn
          icon="mdi-format-header-1"
          size="small"
          :color="editor.isActive('heading', { level: 1 }) ? 'primary' : ''"
          @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
        />
        <v-btn
          icon="mdi-format-header-2"
          size="small"
          :color="editor.isActive('heading', { level: 2 }) ? 'primary' : ''"
          @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
        />
        <v-btn
          icon="mdi-format-header-3"
          size="small"
          :color="editor.isActive('heading', { level: 3 }) ? 'primary' : ''"
          @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
        />
      </v-btn-group>

      <v-divider vertical class="mx-1" />

      <v-btn-group density="compact" variant="text">
        <v-btn
          icon="mdi-format-list-bulleted"
          size="small"
          :color="editor.isActive('bulletList') ? 'primary' : ''"
          @click="editor.chain().focus().toggleBulletList().run()"
        />
        <v-btn
          icon="mdi-format-list-numbered"
          size="small"
          :color="editor.isActive('orderedList') ? 'primary' : ''"
          @click="editor.chain().focus().toggleOrderedList().run()"
        />
        <v-btn
          icon="mdi-format-quote-close"
          size="small"
          :color="editor.isActive('blockquote') ? 'primary' : ''"
          @click="editor.chain().focus().toggleBlockquote().run()"
        />
        <v-btn
          icon="mdi-code-tags"
          size="small"
          :color="editor.isActive('codeBlock') ? 'primary' : ''"
          @click="editor.chain().focus().toggleCodeBlock().run()"
        />
      </v-btn-group>

      <v-divider vertical class="mx-1" />

      <v-btn-group density="compact" variant="text">
        <v-btn
          icon="mdi-image-plus"
          size="small"
          @click="insertImage"
        />
        <v-btn
          icon="mdi-link"
          size="small"
          :color="editor.isActive('link') ? 'primary' : ''"
          @click="insertLink"
        />
      </v-btn-group>

      <v-spacer />

      <v-btn
        :icon="isFullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen'"
        size="small"
        variant="text"
        @click="isFullscreen = !isFullscreen"
      />
    </div>

    <v-divider />

    <!-- Editor content -->
    <editor-content :editor="editor" class="editor-content" />

    <!-- Word count -->
    <div v-if="editor" class="editor-footer d-flex justify-space-between align-center px-3 py-1">
      <span class="text-caption text-grey">
        {{ editor.storage.characterCount?.words?.() || 0 }} words
      </span>
      <span v-if="lastSaved" class="text-caption text-grey">
        Saved {{ formatTimeAgo(lastSaved) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted, watch } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { formatDistanceToNow } from 'date-fns'

const props = withDefaults(defineProps<{
  modelValue?: string
  placeholder?: string
  editable?: boolean
}>(), {
  modelValue: '',
  placeholder: 'Start writing...',
  editable: true,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  save: [html: string]
}>()

const isFullscreen = ref(false)
const lastSaved = ref<string | null>(null)
let saveTimeout: ReturnType<typeof setTimeout> | null = null

const editor = useEditor({
  content: props.modelValue,
  editable: props.editable,
  extensions: [
    StarterKit,
    Image.configure({ inline: false, allowBase64: true }),
    Link.configure({ openOnClick: false, autolink: true }),
    Placeholder.configure({ placeholder: props.placeholder }),
  ],
  onUpdate: ({ editor }) => {
    const html = editor.getHTML()
    emit('update:modelValue', html)

    // Auto-save after 2 seconds idle
    if (saveTimeout) clearTimeout(saveTimeout)
    saveTimeout = setTimeout(() => {
      emit('save', html)
      lastSaved.value = new Date().toISOString()
    }, 2000)
  },
})

watch(() => props.modelValue, (val) => {
  if (editor.value && val !== editor.value.getHTML()) {
    editor.value.commands.setContent(val, false)
  }
})

function insertImage() {
  const url = window.prompt('Image URL:')
  if (url && editor.value) {
    editor.value.chain().focus().setImage({ src: url }).run()
  }
}

function insertLink() {
  const url = window.prompt('Link URL:')
  if (url && editor.value) {
    editor.value.chain().focus().setLink({ href: url }).run()
  }
}

function formatTimeAgo(date: string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

onUnmounted(() => {
  if (saveTimeout) clearTimeout(saveTimeout)
  editor.value?.destroy()
})
</script>

<style lang="scss">
.tiptap-editor {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  &.fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 2000;
    border-radius: 0;
    background: #0f0f1a;
  }
}

.editor-toolbar {
  background: rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}

.editor-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
  min-height: 300px;

  .tiptap {
    outline: none;
    min-height: 100%;

    > * + * {
      margin-top: 0.75em;
    }

    h1 { font-size: 1.75rem; font-weight: 700; }
    h2 { font-size: 1.4rem; font-weight: 600; }
    h3 { font-size: 1.15rem; font-weight: 600; }

    ul, ol {
      padding-left: 1.5rem;
    }

    blockquote {
      border-left: 3px solid rgba(99, 102, 241, 0.5);
      padding-left: 1rem;
      color: rgba(255, 255, 255, 0.6);
      font-style: italic;
    }

    pre {
      background: rgba(0, 0, 0, 0.3);
      border-radius: 8px;
      padding: 12px 16px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.875rem;
      overflow-x: auto;
    }

    code {
      background: rgba(99, 102, 241, 0.15);
      border-radius: 4px;
      padding: 2px 6px;
      font-size: 0.875em;
    }

    img {
      max-width: 100%;
      border-radius: 8px;
      margin: 8px 0;
    }

    a {
      color: rgb(99, 102, 241);
      text-decoration: underline;
      cursor: pointer;
    }

    p.is-editor-empty:first-child::before {
      content: attr(data-placeholder);
      float: left;
      color: rgba(255, 255, 255, 0.25);
      pointer-events: none;
      height: 0;
    }
  }
}

.editor-footer {
  background: rgba(255, 255, 255, 0.02);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}
</style>
