import { defineStore } from 'pinia'
import type { Conversation, ConversationQuote } from '~/types'

interface ConversationFilters {
  companyId: string | null
  source: string | null
  sentimentMin: number | null
  sentimentMax: number | null
  dateFrom: string | null
  dateTo: string | null
  search: string | null
}

interface ConversationsState {
  conversations: Conversation[]
  selectedConversation: Conversation | null
  quotes: ConversationQuote[]
  filters: ConversationFilters
  loading: boolean
  page: number
  pageSize: number
  total: number
}

export const useConversationsStore = defineStore('conversations', {
  state: (): ConversationsState => ({
    conversations: [],
    selectedConversation: null,
    quotes: [],
    filters: {
      companyId: null,
      source: null,
      sentimentMin: null,
      sentimentMax: null,
      dateFrom: null,
      dateTo: null,
      search: null,
    },
    loading: false,
    page: 1,
    pageSize: 20,
    total: 0,
  }),

  getters: {
    totalPages: (state) => Math.ceil(state.total / state.pageSize),

    starredQuotes: (state) =>
      state.quotes.filter((q) => q.isStarred),

    hasActiveFilters: (state) =>
      Object.values(state.filters).some((v) => v !== null),
  },

  actions: {
    async fetchConversations() {
      this.loading = true
      try {
        const config = useRuntimeConfig()
        const params = new URLSearchParams()
        params.set('page', String(this.page))
        params.set('limit', String(this.pageSize))

        if (this.filters.companyId) params.set('company_id', this.filters.companyId)
        if (this.filters.source) params.set('source', this.filters.source)
        if (this.filters.search) params.set('search', this.filters.search)

        const response = await $fetch<{ data: any[]; total: number }>(
          `${config.public.restApiUrl}/api/conversations?${params}`,
        )
        this.conversations = response.data || []
        this.total = response.total || 0
      } catch (err) {
        console.error('Failed to fetch conversations:', err)
      } finally {
        this.loading = false
      }
    },

    async fetchConversation(id: string) {
      this.loading = true
      try {
        const config = useRuntimeConfig()
        const data = await $fetch<any>(
          `${config.public.restApiUrl}/api/conversations/${id}`,
        )
        this.selectedConversation = data
        this.quotes = data.quotes || []
      } catch (err) {
        console.error('Failed to fetch conversation:', err)
      } finally {
        this.loading = false
      }
    },

    async toggleQuoteStar(quoteId: string) {
      const quote = this.quotes.find((q) => q.id === quoteId)
      if (!quote) return

      quote.isStarred = !quote.isStarred

      try {
        const config = useRuntimeConfig()
        await $fetch(`${config.public.restApiUrl}/api/quotes/${quoteId}`, {
          method: 'PATCH',
          body: { is_starred: quote.isStarred ? 1 : 0 },
        })
      } catch (err) {
        quote.isStarred = !quote.isStarred
        console.error('Failed to toggle quote star:', err)
      }
    },

    setFilter(key: keyof ConversationFilters, value: any) {
      ;(this.filters as any)[key] = value
      this.page = 1
    },

    clearFilters() {
      this.filters = {
        companyId: null,
        source: null,
        sentimentMin: null,
        sentimentMax: null,
        dateFrom: null,
        dateTo: null,
        search: null,
      }
      this.page = 1
    },

    setPage(page: number) {
      this.page = page
    },
  },
})
