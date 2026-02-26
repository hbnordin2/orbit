import type { NitroFetchOptions } from 'nitropack'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface UseApiOptions<T> {
  /** HTTP method (defaults to GET) */
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Request body (for POST / PUT / PATCH) */
  body?: Record<string, unknown> | FormData
  /** URL query parameters */
  params?: Record<string, string | number | boolean | undefined | null>
  /** Pagination — page number */
  page?: number
  /** Pagination — items per page */
  pageSize?: number
  /** Additional headers */
  headers?: Record<string, string>
  /** Cache key override (for useFetch deduplication) */
  key?: string
  /** Whether to execute immediately (defaults to true) */
  immediate?: boolean
  /** Custom transform function */
  transform?: (data: unknown) => T
}

interface ApiError {
  statusCode: number
  statusMessage: string
  message: string
  data?: unknown
}

// ---------------------------------------------------------------------------
// Composable
// ---------------------------------------------------------------------------

/**
 * REST API composable.
 *
 * Wraps Nuxt's `useFetch` with automatic base URL resolution from runtime
 * config, pagination parameter injection, and standardised error formatting.
 *
 * @example
 * ```ts
 * const { data, pending, error, refresh } = useApi<Company[]>('/companies', {
 *   params: { status: 'active' },
 *   page: 1,
 *   pageSize: 20,
 * })
 * ```
 */
export function useApi<T = unknown>(
  path: string | Ref<string>,
  options: UseApiOptions<T> = {},
) {
  const config = useRuntimeConfig()
  const baseUrl = config.public.restApiUrl as string

  const {
    method = 'GET',
    body,
    params = {},
    page,
    pageSize,
    headers = {},
    key,
    immediate = true,
    transform,
  } = options

  // -------------------------------------------------------------------------
  // Build query parameters (merge user params + pagination)
  // -------------------------------------------------------------------------
  const queryParams = computed(() => {
    const merged: Record<string, string | number | boolean> = {}

    // User-provided params (strip null / undefined)
    for (const [k, v] of Object.entries(params)) {
      if (v !== null && v !== undefined) {
        merged[k] = v
      }
    }

    // Pagination
    if (page !== undefined) merged.page = page
    if (pageSize !== undefined) merged.pageSize = pageSize

    return merged
  })

  // -------------------------------------------------------------------------
  // Build full URL
  // -------------------------------------------------------------------------
  const url = computed(() => {
    const p = toValue(path)
    // Ensure no double slash between base and path
    const separator = p.startsWith('/') ? '' : '/'
    return `${baseUrl}${separator}${p}`
  })

  // -------------------------------------------------------------------------
  // Inject auth token (client-side)
  // -------------------------------------------------------------------------
  const authHeaders = computed(() => {
    const h: Record<string, string> = { ...headers }

    if (import.meta.client) {
      const token = localStorage.getItem('auth0_access_token')
      if (token) {
        h.Authorization = `Bearer ${token}`
      }
    }

    return h
  })

  // -------------------------------------------------------------------------
  // Execute via useFetch
  // -------------------------------------------------------------------------
  const fetchOptions: NitroFetchOptions<string> = {
    method,
    headers: authHeaders.value,
    params: queryParams.value,
    ...(body && { body }),
  }

  const asyncData = useFetch<T>(url, {
    ...fetchOptions,
    key: key || `api:${toValue(path)}`,
    immediate,
    watch: [queryParams],
    transform: transform as (data: unknown) => T,
    onResponseError({ response }) {
      const err: ApiError = {
        statusCode: response.status,
        statusMessage: response.statusText,
        message: response._data?.message || response.statusText || 'An error occurred',
        data: response._data,
      }
      console.error(`[useApi] ${method} ${toValue(path)} failed:`, err)
    },
  })

  return {
    ...asyncData,
    /**
     * Typed shorthand for the error in our standard API error format.
     */
    apiError: computed((): ApiError | null => {
      const e = asyncData.error.value
      if (!e) return null
      return {
        statusCode: (e as any).statusCode ?? 500,
        statusMessage: (e as any).statusMessage ?? 'Error',
        message: (e as any).message ?? 'An unexpected error occurred',
        data: (e as any).data,
      }
    }),
  }
}
