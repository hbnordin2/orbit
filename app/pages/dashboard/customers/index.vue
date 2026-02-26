<template>
  <div class="customers-page">
    <!-- Header -->
    <div class="page-header">
      <div class="d-flex align-center ga-3">
        <h6 class="page-title">Customers</h6>
        <span class="count-badge">{{ filteredCompanies.length }}</span>
      </div>
      <div class="d-flex align-center ga-2">
        <div class="view-toggle">
          <button
            class="toggle-btn"
            :class="{ active: viewMode === 'table' }"
            @click="viewMode = 'table'"
          >
            <v-icon icon="mdi-table" size="16" />
          </button>
          <button
            class="toggle-btn"
            :class="{ active: viewMode === 'grid' }"
            @click="viewMode = 'grid'"
          >
            <v-icon icon="mdi-view-grid-outline" size="16" />
          </button>
        </div>
        <button class="add-btn" @click="() => {}">
          <v-icon icon="mdi-plus" size="15" />
          Add Customer
        </button>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-bar-inner">
        <!-- Search -->
        <div class="filter-search">
          <v-icon icon="mdi-magnify" size="16" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search companies..."
            class="search-input"
          />
          <button v-if="searchQuery" class="search-clear" @click="searchQuery = ''">
            <v-icon icon="mdi-close" size="14" />
          </button>
        </div>

        <div class="filter-divider" />

        <!-- Industry -->
        <v-select
          v-model="filters.industry"
          :items="industryOptions"
          placeholder="Industry"
          variant="plain"
          density="compact"
          hide-details
          clearable
          class="filter-select"
        />

        <div class="filter-divider" />

        <!-- Status Chips -->
        <div class="status-chips">
          <button
            v-for="s in ['active', 'churned', 'prospect']"
            :key="s"
            class="status-chip"
            :class="{ active: filters.status === s }"
            @click="filters.status = filters.status === s ? null : s"
          >
            {{ s }}
          </button>
        </div>

        <div class="filter-divider" />

        <!-- Sort -->
        <div class="sort-group">
          <span class="sort-label">Sort:</span>
          <v-select
            v-model="sortField"
            :items="sortOptions"
            item-title="label"
            item-value="value"
            variant="plain"
            density="compact"
            hide-details
            class="sort-select"
          />
          <button class="sort-dir-btn" @click="sortDir = sortDir === 'asc' ? 'desc' : 'asc'">
            <v-icon
              :icon="sortDir === 'asc' ? 'mdi-sort-ascending' : 'mdi-sort-descending'"
              size="16"
            />
          </button>
        </div>

        <!-- Clear -->
        <button v-if="hasActiveFilters" class="clear-btn" @click="clearFilters">
          Clear
        </button>
      </div>
    </div>

    <!-- Table View -->
    <div v-if="viewMode === 'table'">
      <div v-if="paginatedCompanies.length > 0" class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Industry</th>
              <th>Plan</th>
              <th>Health</th>
              <th>MRR</th>
              <th>Location</th>
              <th>Status</th>
              <th>Last Contact</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in paginatedCompanies" :key="item.id">
              <td>
                <NuxtLink
                  :to="`/dashboard/customers/${item.id}`"
                  class="company-cell"
                >
                  <span class="company-avatar" :style="{ background: getAvatarBg(item.name) }">
                    {{ item.name.charAt(0) }}
                  </span>
                  <span class="company-info">
                    <span class="company-name">{{ item.name }}</span>
                    <span class="company-domain">{{ item.domain }}</span>
                  </span>
                </NuxtLink>
              </td>
              <td>
                <span class="industry-label">{{ item.industry }}</span>
              </td>
              <td>
                <span class="plan-badge" :class="'plan-' + item.planTier">
                  {{ item.planTier }}
                </span>
              </td>
              <td>
                <div class="health-cell">
                  <div class="health-bar-track">
                    <div
                      class="health-bar-fill"
                      :style="{
                        width: item.healthScore + '%',
                        background: getHealthHex(item.healthScore),
                      }"
                    />
                  </div>
                  <span class="health-num" :style="{ color: getHealthHex(item.healthScore) }">
                    {{ item.healthScore }}
                  </span>
                </div>
              </td>
              <td>
                <span class="mrr-value">${{ item.mrr.toLocaleString() }}</span>
              </td>
              <td>
                <span class="location-text">{{ item.city }}, {{ item.country }}</span>
              </td>
              <td>
                <span class="status-dot" :class="'status-' + item.status">
                  {{ item.status }}
                </span>
              </td>
              <td>
                <span class="date-text">{{ formatDate(item.updatedAt) }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <v-icon icon="mdi-database-off-outline" size="40" style="color: rgba(255,255,255,0.2)" />
        <p class="empty-title">No customers found</p>
        <p class="empty-sub">Try adjusting your filters or search query.</p>
        <button class="clear-btn" @click="clearFilters">Clear All Filters</button>
      </div>
    </div>

    <!-- Grid View -->
    <div v-else>
      <div v-if="paginatedCompanies.length > 0" class="grid-container">
        <NuxtLink
          v-for="company in paginatedCompanies"
          :key="company.id"
          :to="`/dashboard/customers/${company.id}`"
          class="grid-card"
        >
          <div class="grid-card-top">
            <span class="company-avatar sm" :style="{ background: getAvatarBg(company.name) }">
              {{ company.name.charAt(0) }}
            </span>
            <span class="status-dot inline" :class="'status-' + company.status">
              {{ company.status }}
            </span>
          </div>
          <div class="grid-card-name">{{ company.name }}</div>
          <div class="grid-card-domain">{{ company.domain }}</div>
          <div class="grid-card-metrics">
            <span class="grid-metric">
              <span class="grid-metric-val" :style="{ color: getHealthHex(company.healthScore) }">
                {{ company.healthScore }}
              </span>
              <span class="grid-metric-label">Health</span>
            </span>
            <span class="grid-metric">
              <span class="grid-metric-val">${{ (company.mrr / 1000).toFixed(1) }}k</span>
              <span class="grid-metric-label">MRR</span>
            </span>
            <span class="grid-metric">
              <span class="plan-badge sm" :class="'plan-' + company.planTier">
                {{ company.planTier }}
              </span>
            </span>
          </div>
        </NuxtLink>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <v-icon icon="mdi-database-off-outline" size="40" style="color: rgba(255,255,255,0.2)" />
        <p class="empty-title">No customers found</p>
        <p class="empty-sub">Try adjusting your filters or search query.</p>
        <button class="clear-btn" @click="clearFilters">Clear All Filters</button>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="pagination-bar">
      <span class="pagination-info">
        {{ (currentPage - 1) * pageSize + 1 }}–{{ Math.min(currentPage * pageSize, filteredCompanies.length) }}
        of {{ filteredCompanies.length }}
      </span>
      <div class="pagination-controls">
        <button
          class="page-btn"
          :disabled="currentPage <= 1"
          @click="currentPage--"
        >
          <v-icon icon="mdi-chevron-left" size="18" />
        </button>
        <button
          v-for="p in visiblePages"
          :key="p"
          class="page-btn"
          :class="{ active: p === currentPage }"
          @click="currentPage = p"
        >
          {{ p }}
        </button>
        <button
          class="page-btn"
          :disabled="currentPage >= totalPages"
          @click="currentPage++"
        >
          <v-icon icon="mdi-chevron-right" size="18" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Fuse from 'fuse.js'
import { format } from 'date-fns'
import type { Company } from '~/types'

definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'Customers',
})

// ---------------------------------------------------------------------------
// View mode — default to table
// ---------------------------------------------------------------------------
const viewMode = ref<'grid' | 'table'>('table')

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------
const companies = ref<Company[]>([
  { id: '1', name: 'Acme Corp', domain: 'acme.com', logoUrl: null, industry: 'SaaS', planTier: 'enterprise', healthScore: 85, mrr: 12500, country: 'United States', city: 'San Francisco', latitude: 37.77, longitude: -122.42, employeeCount: 250, foundedYear: 2018, status: 'active', createdAt: '2024-01-15', updatedAt: '2025-02-20' },
  { id: '2', name: 'BritTech Ltd', domain: 'brittech.co.uk', logoUrl: null, industry: 'FinTech', planTier: 'pro', healthScore: 72, mrr: 8900, country: 'United Kingdom', city: 'London', latitude: 51.51, longitude: -0.13, employeeCount: 120, foundedYear: 2019, status: 'active', createdAt: '2024-03-10', updatedAt: '2025-02-18' },
  { id: '3', name: 'ParisData', domain: 'parisdata.fr', logoUrl: null, industry: 'Analytics', planTier: 'starter', healthScore: 55, mrr: 3200, country: 'France', city: 'Paris', latitude: 48.86, longitude: 2.35, employeeCount: 45, foundedYear: 2020, status: 'active', createdAt: '2024-05-22', updatedAt: '2025-02-15' },
  { id: '4', name: 'TokyoAI', domain: 'tokyoai.jp', logoUrl: null, industry: 'AI/ML', planTier: 'enterprise', healthScore: 92, mrr: 18000, country: 'Japan', city: 'Tokyo', latitude: 35.68, longitude: 139.65, employeeCount: 500, foundedYear: 2017, status: 'active', createdAt: '2024-02-01', updatedAt: '2025-02-22' },
  { id: '5', name: 'SGFinance', domain: 'sgfinance.sg', logoUrl: null, industry: 'FinTech', planTier: 'pro', healthScore: 32, mrr: 6700, country: 'Singapore', city: 'Singapore', latitude: 1.35, longitude: 103.82, employeeCount: 80, foundedYear: 2021, status: 'active', createdAt: '2024-06-11', updatedAt: '2025-01-30' },
  { id: '6', name: 'AussieDev', domain: 'aussiedev.com.au', logoUrl: null, industry: 'DevTools', planTier: 'starter', healthScore: 71, mrr: 2800, country: 'Australia', city: 'Sydney', latitude: -33.87, longitude: 151.21, employeeCount: 30, foundedYear: 2022, status: 'active', createdAt: '2024-07-05', updatedAt: '2025-02-10' },
  { id: '7', name: 'BerlinOps', domain: 'berlinops.de', logoUrl: null, industry: 'Infrastructure', planTier: 'pro', healthScore: 48, mrr: 5500, country: 'Germany', city: 'Berlin', latitude: 52.52, longitude: 13.41, employeeCount: 60, foundedYear: 2020, status: 'active', createdAt: '2024-04-18', updatedAt: '2025-02-05' },
  { id: '8', name: 'NYC Systems', domain: 'nycsystems.com', logoUrl: null, industry: 'SaaS', planTier: 'enterprise', healthScore: 88, mrr: 22000, country: 'United States', city: 'New York', latitude: 40.71, longitude: -74.01, employeeCount: 350, foundedYear: 2016, status: 'active', createdAt: '2024-01-20', updatedAt: '2025-02-21' },
  { id: '9', name: 'MumbaiTech', domain: 'mumbaitech.in', logoUrl: null, industry: 'AI/ML', planTier: 'starter', healthScore: 76, mrr: 4200, country: 'India', city: 'Mumbai', latitude: 19.08, longitude: 72.88, employeeCount: 90, foundedYear: 2021, status: 'active', createdAt: '2024-08-01', updatedAt: '2025-02-12' },
  { id: '10', name: 'SaoPauloSoft', domain: 'spsoft.com.br', logoUrl: null, industry: 'E-commerce', planTier: 'free', healthScore: 60, mrr: 0, country: 'Brazil', city: 'Sao Paulo', latitude: -23.55, longitude: -46.63, employeeCount: 25, foundedYear: 2023, status: 'prospect', createdAt: '2024-09-15', updatedAt: '2025-01-20' },
  { id: '11', name: 'MoscowData', domain: 'moscowdata.ru', logoUrl: null, industry: 'Analytics', planTier: 'starter', healthScore: 28, mrr: 1800, country: 'Russia', city: 'Moscow', latitude: 55.76, longitude: 37.62, employeeCount: 40, foundedYear: 2022, status: 'churned', createdAt: '2024-04-01', updatedAt: '2024-11-15' },
  { id: '12', name: 'DubaiCloud', domain: 'dubaicloud.ae', logoUrl: null, industry: 'Infrastructure', planTier: 'pro', healthScore: 83, mrr: 9500, country: 'UAE', city: 'Dubai', latitude: 25.2, longitude: 55.27, employeeCount: 110, foundedYear: 2019, status: 'active', createdAt: '2024-03-25', updatedAt: '2025-02-19' },
])

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------
const searchQuery = ref('')
const filters = reactive({
  industry: null as string | null,
  planTier: null as string | null,
  healthRange: [0, 100] as [number, number],
  country: null as string | null,
  status: null as string | null,
})

const sortField = ref<string>('name')
const sortDir = ref<'asc' | 'desc'>('asc')

const sortOptions = [
  { label: 'Name', value: 'name' },
  { label: 'Health', value: 'healthScore' },
  { label: 'MRR', value: 'mrr' },
  { label: 'Last Contact', value: 'updatedAt' },
]

const industryOptions = computed(() => [...new Set(companies.value.map((c) => c.industry))].sort())
const planTierOptions = ['free', 'starter', 'pro', 'enterprise']
const countryOptions = computed(() => [...new Set(companies.value.map((c) => c.country))].sort())

const hasActiveFilters = computed(() => {
  return (
    searchQuery.value?.trim() ||
    filters.industry ||
    filters.planTier !== null ||
    filters.country ||
    filters.status ||
    filters.healthRange[0] !== 0 ||
    filters.healthRange[1] !== 100
  )
})

// ---------------------------------------------------------------------------
// Fuse.js search
// ---------------------------------------------------------------------------
const fuse = computed(
  () =>
    new Fuse(companies.value, {
      keys: ['name', 'domain', 'industry', 'city', 'country'],
      threshold: 0.4,
    }),
)

// ---------------------------------------------------------------------------
// Filtered + sorted
// ---------------------------------------------------------------------------
const filteredCompanies = computed(() => {
  let result = companies.value

  // Fuzzy search
  if (searchQuery.value?.trim()) {
    const fuseResults = fuse.value.search(searchQuery.value.trim())
    result = fuseResults.map((r) => r.item)
  }

  // Industry filter
  if (filters.industry) {
    result = result.filter((c) => c.industry === filters.industry)
  }

  // Plan tier filter
  if (filters.planTier !== null && filters.planTier !== undefined) {
    const tier = planTierOptions[filters.planTier as unknown as number]
    if (tier) {
      result = result.filter((c) => c.planTier === tier)
    }
  }

  // Health range filter
  result = result.filter(
    (c) => c.healthScore >= filters.healthRange[0] && c.healthScore <= filters.healthRange[1],
  )

  // Country filter
  if (filters.country) {
    result = result.filter((c) => c.country === filters.country)
  }

  // Status filter
  if (filters.status) {
    result = result.filter((c) => c.status === filters.status)
  }

  // Sort
  const dir = sortDir.value === 'asc' ? 1 : -1
  result = [...result].sort((a, b) => {
    const field = sortField.value as keyof Company
    const aVal = a[field]
    const bVal = b[field]
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return aVal.localeCompare(bVal) * dir
    }
    return ((aVal as number) - (bVal as number)) * dir
  })

  return result
})

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------
const currentPage = ref(1)
const pageSize = 12

const totalPages = computed(() => Math.ceil(filteredCompanies.value.length / pageSize))

const paginatedCompanies = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredCompanies.value.slice(start, start + pageSize)
})

const visiblePages = computed(() => {
  const pages: number[] = []
  const total = totalPages.value
  const current = currentPage.value
  const maxVisible = 7
  let start = Math.max(1, current - Math.floor(maxVisible / 2))
  let end = Math.min(total, start + maxVisible - 1)
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// Reset page on filter change
watch([searchQuery, filters, sortField, sortDir], () => {
  currentPage.value = 1
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getHealthHex(score: number): string {
  if (score >= 70) return '#7DE2D1'
  if (score >= 40) return '#F5A35C'
  return '#EF5350'
}

function getAvatarBg(name: string): string {
  const colors = ['#36A2EF', '#7DE2D1', '#F5A35C', '#A78BFA', '#F472B6', '#34D399']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d, yyyy')
}

function clearFilters() {
  searchQuery.value = ''
  filters.industry = null
  filters.planTier = null
  filters.healthRange = [0, 100]
  filters.country = null
  filters.status = null
}
</script>

<style lang="scss" scoped>
/* ============================================= */
/* Page Layout                                   */
/* ============================================= */
.customers-page {
  max-width: 1400px;
  margin: 0 auto;
}

/* ============================================= */
/* Header                                        */
/* ============================================= */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.page-title {
  font-size: 16px;
  font-weight: 600;
  color: #dfe1e6;
  letter-spacing: 0;
  margin: 0;
}

.count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: #36A2EF;
  background: rgba(54, 162, 239, 0.12);
  border-radius: 10px;
  padding: 1px 8px;
  min-width: 24px;
  height: 20px;
}

.view-toggle {
  display: flex;
  background: #1d1e24;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 6px;
  overflow: hidden;
}

.toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 30px;
  border: none;
  background: none;
  color: rgba(255, 255, 255, 0.35);
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    color: rgba(255, 255, 255, 0.6);
  }

  &.active {
    background: rgba(54, 162, 239, 0.15);
    color: #36A2EF;
  }
}

.add-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 500;
  color: #fff;
  background: #36A2EF;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: #2b8fd6;
  }
}

/* ============================================= */
/* Filter Bar                                    */
/* ============================================= */
.filter-bar {
  margin-bottom: 16px;
  background: #1d1e24;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 6px;
  padding: 0 12px;
}

.filter-bar-inner {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  flex-wrap: wrap;
}

.filter-search {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 200px;
  position: relative;
}

.search-icon {
  color: rgba(255, 255, 255, 0.3);
  flex-shrink: 0;
}

.search-input {
  width: 100%;
  background: none;
  border: none;
  outline: none;
  font-size: 13px;
  color: #dfe1e6;
  padding: 8px 0;

  &::placeholder {
    color: rgba(255, 255, 255, 0.3);
  }
}

.search-clear {
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  padding: 2px;
  border-radius: 3px;

  &:hover {
    color: rgba(255, 255, 255, 0.6);
    background: rgba(255, 255, 255, 0.05);
  }
}

.filter-divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.07);
  flex-shrink: 0;
}

.filter-select {
  flex: 0 0 130px;
  font-size: 13px;

  :deep(.v-field) {
    padding: 0;
    min-height: 30px !important;
  }

  :deep(.v-field__input) {
    font-size: 13px;
    padding: 4px 0;
    min-height: unset;
    color: #dfe1e6;
  }

  :deep(.v-field__clearable) {
    padding: 0;
    margin: 0;
  }

  :deep(.v-input__details) {
    display: none;
  }

  :deep(.v-field__append-inner) {
    padding: 0;
  }

  :deep(.v-label) {
    font-size: 13px;
  }
}

.status-chips {
  display: flex;
  gap: 4px;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.5);
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  cursor: pointer;
  text-transform: capitalize;
  transition: all 0.15s;

  &:hover {
    border-color: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.7);
  }

  &.active {
    background: rgba(54, 162, 239, 0.12);
    border-color: rgba(54, 162, 239, 0.3);
    color: #36A2EF;
  }
}

.sort-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.sort-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.35);
  white-space: nowrap;
}

.sort-select {
  flex: 0 0 110px;
  font-size: 13px;

  :deep(.v-field) {
    padding: 0;
    min-height: 26px !important;
  }

  :deep(.v-field__input) {
    font-size: 12px;
    padding: 2px 0;
    min-height: unset;
    color: rgba(255, 255, 255, 0.65);
  }

  :deep(.v-input__details) {
    display: none;
  }

  :deep(.v-field__append-inner) {
    padding: 0;
  }
}

.sort-dir-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  color: rgba(255, 255, 255, 0.4);
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.7);
  }
}

.clear-btn {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  font-size: 12px;
  font-weight: 500;
  color: #36A2EF;
  background: rgba(54, 162, 239, 0.08);
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.15s;
  margin-left: auto;

  &:hover {
    background: rgba(54, 162, 239, 0.15);
  }
}

/* ============================================= */
/* Data Table                                    */
/* ============================================= */
.data-table-wrap {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th {
    text-align: left;
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.45);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    background: #25262d;
    white-space: nowrap;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);

    &:first-child {
      border-radius: 6px 0 0 0;
    }

    &:last-child {
      border-radius: 0 6px 0 0;
    }
  }

  td {
    padding: 8px 14px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    vertical-align: middle;
    white-space: nowrap;
    color: #dfe1e6;
  }

  tbody tr {
    transition: background 0.1s;

    &:hover {
      background: rgba(255, 255, 255, 0.02);
    }

    &:last-child td {
      border-bottom: none;
    }
  }
}

.company-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: inherit;
}

.company-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;

  &.sm {
    width: 26px;
    height: 26px;
    font-size: 11px;
  }
}

.company-info {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.company-name {
  font-size: 13px;
  font-weight: 500;
  color: #dfe1e6;
}

.company-domain {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.35);
}

.industry-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.55);
}

.plan-badge {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 3px;
  text-transform: capitalize;

  &.plan-enterprise {
    color: #A78BFA;
    background: rgba(167, 139, 250, 0.12);
  }

  &.plan-pro {
    color: #36A2EF;
    background: rgba(54, 162, 239, 0.12);
  }

  &.plan-starter {
    color: #7DE2D1;
    background: rgba(125, 226, 209, 0.12);
  }

  &.plan-free {
    color: rgba(255, 255, 255, 0.4);
    background: rgba(255, 255, 255, 0.05);
  }

  &.sm {
    height: 18px;
    font-size: 10px;
    padding: 0 6px;
  }
}

.health-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.health-bar-track {
  width: 48px;
  height: 4px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 2px;
  overflow: hidden;
}

.health-bar-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s;
}

.health-num {
  font-size: 12px;
  font-weight: 600;
  min-width: 20px;
}

.mrr-value {
  font-size: 13px;
  font-weight: 500;
  color: #dfe1e6;
}

.location-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.45);
}

.status-dot {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 500;
  text-transform: capitalize;

  &::before {
    content: '';
    display: block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  &.status-active {
    color: #7DE2D1;
    &::before { background: #7DE2D1; }
  }

  &.status-churned {
    color: #EF5350;
    &::before { background: #EF5350; }
  }

  &.status-prospect {
    color: #F5A35C;
    &::before { background: #F5A35C; }
  }

  &.inline {
    font-size: 10px;
    height: 18px;
    padding: 0 6px;
    background: rgba(255, 255, 255, 0.04);
    border-radius: 3px;
  }
}

.date-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
}

/* ============================================= */
/* Grid View                                     */
/* ============================================= */
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 10px;
}

.grid-card {
  display: block;
  background: #1d1e24;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 6px;
  padding: 14px;
  text-decoration: none;
  color: inherit;
  transition: border-color 0.15s;
  cursor: pointer;

  &:hover {
    border-color: rgba(54, 162, 239, 0.3);
  }
}

.grid-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.grid-card-name {
  font-size: 14px;
  font-weight: 600;
  color: #dfe1e6;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.grid-card-domain {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.35);
  margin-bottom: 12px;
}

.grid-card-metrics {
  display: flex;
  align-items: center;
  gap: 14px;
}

.grid-metric {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.grid-metric-val {
  font-size: 14px;
  font-weight: 600;
  color: #dfe1e6;
  line-height: 1.2;
}

.grid-metric-label {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

/* ============================================= */
/* Empty State                                   */
/* ============================================= */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
  text-align: center;
}

.empty-title {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.5);
  margin: 12px 0 4px;
}

.empty-sub {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.3);
  margin-bottom: 16px;
}

/* ============================================= */
/* Pagination                                    */
/* ============================================= */
.pagination-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
  padding: 0 4px;
}

.pagination-info {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.35);
}

.pagination-controls {
  display: flex;
  gap: 2px;
}

.page-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 30px;
  height: 28px;
  padding: 0 6px;
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.5);
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;

  &:hover:not(:disabled) {
    border-color: rgba(255, 255, 255, 0.15);
    color: rgba(255, 255, 255, 0.8);
  }

  &.active {
    background: rgba(54, 162, 239, 0.15);
    border-color: rgba(54, 162, 239, 0.3);
    color: #36A2EF;
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
}
</style>
