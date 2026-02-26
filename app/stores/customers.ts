import { gql } from '@apollo/client/core'
import { useQuery, useMutation } from '@vue/apollo-composable'
import type { Company, CompanyFilters, PaginatedResponse } from '~/types'

// ---------------------------------------------------------------------------
// GraphQL documents
// ---------------------------------------------------------------------------

const COMPANIES_QUERY = gql`
  query Companies(
    $page: Int
    $pageSize: Int
    $search: String
    $filter: CompanyFilterInput
    $sortBy: String
    $sortOrder: String
  ) {
    companies(
      page: $page
      pageSize: $pageSize
      search: $search
      filter: $filter
      sortBy: $sortBy
      sortOrder: $sortOrder
    ) {
      data {
        id
        name
        domain
        logoUrl
        industry
        planTier
        healthScore
        mrr
        country
        city
        latitude
        longitude
        employeeCount
        foundedYear
        status
        createdAt
        updatedAt
      }
      total
      page
      pageSize
      totalPages
      hasNextPage
      hasPreviousPage
    }
  }
`

const COMPANY_QUERY = gql`
  query Company($id: ID!) {
    company(id: $id) {
      id
      name
      domain
      logoUrl
      industry
      planTier
      healthScore
      mrr
      country
      city
      latitude
      longitude
      employeeCount
      foundedYear
      status
      createdAt
      updatedAt
    }
  }
`

const UPDATE_COMPANY_HEALTH_MUTATION = gql`
  mutation UpdateCompanyHealth($id: ID!, $healthScore: Int!) {
    updateCompanyHealth(id: $id, healthScore: $healthScore) {
      id
      healthScore
      updatedAt
    }
  }
`

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface CustomersState {
  companies: Company[]
  selectedCompany: Company | null
  filters: CompanyFilters
  loading: boolean
  searchQuery: string
  page: number
  pageSize: number
  total: number
  totalPages: number
  sortBy: string
  sortOrder: 'asc' | 'desc'
}

export const useCustomersStore = defineStore('customers', {
  state: (): CustomersState => ({
    companies: [],
    selectedCompany: null,
    filters: {
      industry: null,
      planTier: null,
      healthScoreMin: null,
      healthScoreMax: null,
      country: null,
      status: null,
    },
    loading: false,
    searchQuery: '',
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0,
    sortBy: 'name',
    sortOrder: 'asc',
  }),

  getters: {
    hasActiveFilters: (state): boolean => {
      return Object.values(state.filters).some((v) => v !== null)
    },

    activeFilterCount: (state): number => {
      return Object.values(state.filters).filter((v) => v !== null).length
    },

    companiesByHealth:
      (state) =>
      (threshold: number): Company[] => {
        return state.companies.filter((c) => c.healthScore >= threshold)
      },

    atRiskCompanies: (state): Company[] => {
      return state.companies.filter((c) => c.healthScore < 40)
    },

    healthyCompanies: (state): Company[] => {
      return state.companies.filter((c) => c.healthScore >= 70)
    },

    queryVariables: (state) => ({
      page: state.page,
      pageSize: state.pageSize,
      search: state.searchQuery || undefined,
      filter: state.filters,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder,
    }),
  },

  actions: {
    /**
     * Fetch the paginated companies list via Apollo.
     */
    async fetchCompanies() {
      this.loading = true

      try {
        const { result, onResult } = useQuery<{
          companies: PaginatedResponse<Company>
        }>(COMPANIES_QUERY, this.queryVariables)

        // If result is already resolved (from cache)
        if (result.value?.companies) {
          this._applyCompaniesResult(result.value.companies)
        }

        // Listen for fresh data
        onResult((queryResult) => {
          if (queryResult.data?.companies) {
            this._applyCompaniesResult(queryResult.data.companies)
          }
        })
      }
      catch (error) {
        console.error('[CustomersStore] fetchCompanies failed:', error)
      }
      finally {
        this.loading = false
      }
    },

    /**
     * Fetch a single company by ID.
     */
    async fetchCompany(id: string) {
      this.loading = true

      try {
        const { result, onResult } = useQuery<{ company: Company }>(
          COMPANY_QUERY,
          { id },
        )

        if (result.value?.company) {
          this.selectedCompany = result.value.company
        }

        onResult((queryResult) => {
          if (queryResult.data?.company) {
            this.selectedCompany = queryResult.data.company
          }
        })
      }
      catch (error) {
        console.error('[CustomersStore] fetchCompany failed:', error)
      }
      finally {
        this.loading = false
      }
    },

    /**
     * Update a company's health score.
     */
    async updateCompanyHealth(id: string, healthScore: number) {
      try {
        const { mutate } = useMutation(UPDATE_COMPANY_HEALTH_MUTATION)
        const result = await mutate({ id, healthScore })

        if (result?.data?.updateCompanyHealth) {
          // Update in list
          const idx = this.companies.findIndex((c) => c.id === id)
          if (idx !== -1) {
            this.companies[idx] = {
              ...this.companies[idx],
              ...result.data.updateCompanyHealth,
            }
          }
          // Update selected if viewing
          if (this.selectedCompany?.id === id) {
            this.selectedCompany = {
              ...this.selectedCompany,
              ...result.data.updateCompanyHealth,
            }
          }
        }
      }
      catch (error) {
        console.error('[CustomersStore] updateCompanyHealth failed:', error)
      }
    },

    /**
     * Set a filter value. Pass `null` to clear.
     */
    setFilter<K extends keyof CompanyFilters>(
      key: K,
      value: CompanyFilters[K],
    ) {
      this.filters[key] = value
      this.page = 1 // Reset pagination when filters change
    },

    /**
     * Clear all filters.
     */
    clearFilters() {
      this.filters = {
        industry: null,
        planTier: null,
        healthScoreMin: null,
        healthScoreMax: null,
        country: null,
        status: null,
      }
      this.page = 1
    },

    /**
     * Set search query.
     */
    setSearch(query: string) {
      this.searchQuery = query
      this.page = 1 // Reset pagination on new search
    },

    /**
     * Set sort parameters.
     */
    setSort(sortBy: string, sortOrder: 'asc' | 'desc' = 'asc') {
      this.sortBy = sortBy
      this.sortOrder = sortOrder
    },

    /**
     * Go to a specific page.
     */
    setPage(page: number) {
      this.page = page
    },

    /**
     * Clear selected company.
     */
    clearSelectedCompany() {
      this.selectedCompany = null
    },

    // -----------------------------------------------------------------------
    // Private helpers
    // -----------------------------------------------------------------------
    _applyCompaniesResult(result: PaginatedResponse<Company>) {
      this.companies = result.data
      this.total = result.total
      this.totalPages = result.totalPages
      this.page = result.page
      this.loading = false
    },
  },
})
