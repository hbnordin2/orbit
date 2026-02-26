import { useEventSource } from '@vueuse/core'
import type { ActivityFeedItem, ActivityEventType } from '~/types'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface UseActivityFeedOptions {
  /** Maximum number of items to keep in the reactive list (default: 50) */
  maxItems?: number
  /** Filter to specific event types (default: all) */
  eventTypes?: ActivityEventType[]
  /** Whether to auto-connect on creation (default: true) */
  autoConnect?: boolean
}

// ---------------------------------------------------------------------------
// Composable
// ---------------------------------------------------------------------------

/**
 * SSE-powered activity feed composable.
 *
 * Connects to the backend SSE endpoint and maintains a reactive list of
 * recent activity items. Items are parsed, typed, and prepended (newest first).
 *
 * @example
 * ```ts
 * const { activities, connected, error, connect, disconnect } = useActivityFeed({
 *   maxItems: 30,
 *   eventTypes: ['conversation_added', 'feedback_submitted'],
 * })
 * ```
 */
export function useActivityFeed(options: UseActivityFeedOptions = {}) {
  const {
    maxItems = 50,
    eventTypes,
    autoConnect = true,
  } = options

  const config = useRuntimeConfig()
  const sseUrl = config.public.sseUrl as string

  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------
  const activities = ref<ActivityFeedItem[]>([])
  const connected = ref(false)
  const connectionError = ref<string | null>(null)

  // -------------------------------------------------------------------------
  // SSE connection (only on client)
  // -------------------------------------------------------------------------
  let eventSourceReturn: ReturnType<typeof useEventSource> | null = null

  function connect() {
    if (import.meta.server) return
    if (eventSourceReturn) return // Already connected

    const endpoint = eventTypes?.length
      ? `${sseUrl}/activity?types=${eventTypes.join(',')}`
      : `${sseUrl}/activity`

    eventSourceReturn = useEventSource(endpoint, [], {
      autoReconnect: {
        retries: 5,
        delay: 2000,
        onFailed() {
          connectionError.value = 'Failed to connect to activity feed after 5 retries'
          connected.value = false
        },
      },
    })

    // Watch for status changes
    watch(
      () => eventSourceReturn!.status.value,
      (status) => {
        connected.value = status === 'OPEN'
        if (status === 'OPEN') {
          connectionError.value = null
        }
      },
    )

    // Watch for error
    watch(
      () => eventSourceReturn!.error.value,
      (err) => {
        if (err) {
          connectionError.value = 'Activity feed connection error'
          console.error('[useActivityFeed] SSE error:', err)
        }
      },
    )

    // Watch for data
    watch(
      () => eventSourceReturn!.data.value,
      (raw) => {
        if (!raw) return

        try {
          const item = parseActivityItem(raw)
          if (!item) return

          // Apply event type filter
          if (eventTypes?.length && !eventTypes.includes(item.eventType)) {
            return
          }

          // Prepend (newest first) and trim to max
          activities.value = [item, ...activities.value].slice(0, maxItems)
        }
        catch (err) {
          console.warn('[useActivityFeed] Failed to parse event:', err)
        }
      },
    )
  }

  function disconnect() {
    if (eventSourceReturn) {
      eventSourceReturn.close()
      eventSourceReturn = null
      connected.value = false
    }
  }

  function clear() {
    activities.value = []
  }

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  function parseActivityItem(raw: string): ActivityFeedItem | null {
    const parsed = JSON.parse(raw)

    if (!parsed || !parsed.id || !parsed.eventType) {
      return null
    }

    return {
      id: parsed.id,
      eventType: parsed.eventType as ActivityEventType,
      entityType: parsed.entityType ?? '',
      entityId: parsed.entityId ?? '',
      companyId: parsed.companyId ?? '',
      actorName: parsed.actorName ?? 'System',
      metadata: parsed.metadata ?? {},
      createdAt: parsed.createdAt ?? new Date().toISOString(),
    }
  }

  // -------------------------------------------------------------------------
  // Auto-connect
  // -------------------------------------------------------------------------
  if (autoConnect && import.meta.client) {
    connect()
  }

  // Clean up on scope disposal
  onScopeDispose(() => {
    disconnect()
  })

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------
  return {
    /** Reactive list of activity items (newest first) */
    activities: readonly(activities),
    /** Whether the SSE connection is open */
    connected: readonly(connected),
    /** Connection error message, if any */
    error: readonly(connectionError),
    /** Manually open the SSE connection */
    connect,
    /** Close the SSE connection */
    disconnect,
    /** Clear all buffered activities */
    clear,
  }
}
