import { defineStore } from 'pinia'
import type { Note } from '~/types'

interface NotesState {
  notes: Note[]
  selectedNote: Note | null
  loading: boolean
  saving: boolean
  searchQuery: string
  sortBy: 'updatedAt' | 'title' | 'pinned'
}

export const useNotesStore = defineStore('notes', {
  state: (): NotesState => ({
    notes: [],
    selectedNote: null,
    loading: false,
    saving: false,
    searchQuery: '',
    sortBy: 'updatedAt',
  }),

  getters: {
    filteredNotes: (state) => {
      let result = [...state.notes]

      if (state.searchQuery.trim()) {
        const q = state.searchQuery.toLowerCase()
        result = result.filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.contentMarkdown.toLowerCase().includes(q) ||
            n.tags.some((t: string) => t.toLowerCase().includes(q)),
        )
      }

      result.sort((a, b) => {
        if (state.sortBy === 'pinned') {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
        }
        if (state.sortBy === 'title') {
          return a.title.localeCompare(b.title)
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      })

      return result
    },

    pinnedCount: (state) => state.notes.filter((n) => n.isPinned).length,
  },

  actions: {
    async fetchNotes() {
      this.loading = true
      try {
        const config = useRuntimeConfig()
        const response = await $fetch<{ data: any[]; total: number }>(
          `${config.public.restApiUrl}/api/notes?limit=200`,
        )
        this.notes = response.data || []
      } catch (err) {
        console.error('Failed to fetch notes:', err)
      } finally {
        this.loading = false
      }
    },

    async saveNote(note: Partial<Note>) {
      this.saving = true
      try {
        const config = useRuntimeConfig()
        if (note.id) {
          const updated = await $fetch<Note>(
            `${config.public.restApiUrl}/api/notes/${note.id}`,
            {
              method: 'PATCH',
              body: {
                title: note.title,
                content_html: note.contentHtml,
                content_markdown: note.contentMarkdown,
                tags: JSON.stringify(note.tags || []),
                is_pinned: note.isPinned ? 1 : 0,
              },
            },
          )
          const idx = this.notes.findIndex((n) => n.id === note.id)
          if (idx >= 0) this.notes[idx] = { ...this.notes[idx], ...updated }
        } else {
          const created = await $fetch<Note>(
            `${config.public.restApiUrl}/api/notes`,
            {
              method: 'POST',
              body: {
                title: note.title || 'Untitled Note',
                content_html: note.contentHtml || '',
                content_markdown: note.contentMarkdown || '',
                tags: JSON.stringify(note.tags || []),
                company_id: note.companyId || null,
                author_name: 'Current User',
              },
            },
          )
          this.notes.unshift(created)
          this.selectedNote = created
        }
      } catch (err) {
        console.error('Failed to save note:', err)
      } finally {
        this.saving = false
      }
    },

    async deleteNote(id: string) {
      try {
        const config = useRuntimeConfig()
        await $fetch(`${config.public.restApiUrl}/api/notes/${id}`, {
          method: 'DELETE',
        })
        this.notes = this.notes.filter((n) => n.id !== id)
        if (this.selectedNote?.id === id) {
          this.selectedNote = null
        }
      } catch (err) {
        console.error('Failed to delete note:', err)
      }
    },

    selectNote(note: Note | null) {
      this.selectedNote = note
    },

    createNewNote() {
      const newNote: Note = {
        id: '',
        title: 'Untitled Note',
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
      this.selectedNote = newNote
    },

    setSearch(query: string) {
      this.searchQuery = query
    },

    setSortBy(sort: NotesState['sortBy']) {
      this.sortBy = sort
    },
  },
})
