import { defineStore } from 'pinia'
import type { FeedbackItem } from '~/types'

type FeedbackStatus = 'new' | 'under_review' | 'planned' | 'in_progress' | 'shipped'

interface FeedbackState {
  items: FeedbackItem[]
  loading: boolean
  filters: {
    priority: string | null
    category: string | null
    companyId: string | null
  }
}

export const useFeedbackStore = defineStore('feedback', {
  state: (): FeedbackState => ({
    items: [],
    loading: false,
    filters: {
      priority: null,
      category: null,
      companyId: null,
    },
  }),

  getters: {
    byStatus: (state) => {
      return (status: FeedbackStatus) =>
        state.items.filter((item) => item.status === status)
    },

    columns: (state) => {
      const statuses: FeedbackStatus[] = [
        'new',
        'under_review',
        'planned',
        'in_progress',
        'shipped',
      ]

      return statuses.map((status) => ({
        status,
        label: status
          .split('_')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' '),
        items: state.items.filter((item) => {
          let match = item.status === status
          if (state.filters.priority) {
            match = match && item.priority === state.filters.priority
          }
          if (state.filters.category) {
            match = match && item.category === state.filters.category
          }
          if (state.filters.companyId) {
            match = match && item.companyId === state.filters.companyId
          }
          return match
        }),
      }))
    },

    totalCount: (state) => state.items.length,

    categories: (state) => {
      return [...new Set(state.items.map((i) => i.category))].sort()
    },
  },

  actions: {
    async fetchFeedback() {
      this.loading = true
      try {
        const config = useRuntimeConfig()
        const response = await $fetch<{ data: any[]; total: number }>(
          `${config.public.restApiUrl}/api/feedback?limit=200`,
        )
        this.items = response.data || []
      } catch (err) {
        console.error('Failed to fetch feedback:', err)
      } finally {
        this.loading = false
      }
    },

    async updateStatus(id: string, newStatus: FeedbackStatus) {
      const item = this.items.find((i) => i.id === id)
      if (!item) return

      const oldStatus = item.status
      // Optimistic update
      item.status = newStatus

      try {
        const config = useRuntimeConfig()
        await $fetch(`${config.public.restApiUrl}/api/feedback/${id}`, {
          method: 'PATCH',
          body: { status: newStatus },
        })
      } catch (err) {
        // Revert on failure
        item.status = oldStatus
        console.error('Failed to update feedback status:', err)
      }
    },

    setFilter(key: keyof FeedbackState['filters'], value: string | null) {
      this.filters[key] = value
    },

    clearFilters() {
      this.filters.priority = null
      this.filters.category = null
      this.filters.companyId = null
    },
  },
})
