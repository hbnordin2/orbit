import type { ThemeMode, SupportedLocale } from '~/types'

interface AppState {
  sidebarCollapsed: boolean
  currentLocale: SupportedLocale
  theme: ThemeMode
  notificationsCount: number
}

export const useAppStore = defineStore('app', {
  state: (): AppState => ({
    sidebarCollapsed: false,
    currentLocale: 'en',
    theme: 'dark',
    notificationsCount: 0,
  }),

  getters: {
    isDark: (state): boolean => state.theme === 'dark',

    sidebarWidth: (state): number => (state.sidebarCollapsed ? 56 : 240),

    hasNotifications: (state): boolean => state.notificationsCount > 0,

    formattedNotificationsCount: (state): string => {
      if (state.notificationsCount === 0) return ''
      if (state.notificationsCount > 99) return '99+'
      return String(state.notificationsCount)
    },
  },

  actions: {
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },

    setSidebarCollapsed(collapsed: boolean) {
      this.sidebarCollapsed = collapsed
    },

    setLocale(locale: SupportedLocale) {
      this.currentLocale = locale
    },

    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark'
    },

    setTheme(theme: ThemeMode) {
      this.theme = theme
    },

    incrementNotifications(count: number = 1) {
      this.notificationsCount += count
    },

    resetNotifications() {
      this.notificationsCount = 0
    },

    setNotificationsCount(count: number) {
      this.notificationsCount = count
    },

    /**
     * Hydrate initial state from persisted preferences (localStorage).
     * Called once on app mount (client-side only).
     */
    hydrate() {
      if (import.meta.server) return

      const savedTheme = localStorage.getItem('orbit_theme') as ThemeMode | null
      if (savedTheme && (savedTheme === 'dark' || savedTheme === 'light')) {
        this.theme = savedTheme
      }

      const savedSidebar = localStorage.getItem('orbit_sidebar_collapsed')
      if (savedSidebar !== null) {
        this.sidebarCollapsed = savedSidebar === 'true'
      }
    },

    /**
     * Persist current preferences to localStorage.
     */
    persist() {
      if (import.meta.server) return

      localStorage.setItem('orbit_theme', this.theme)
      localStorage.setItem('orbit_sidebar_collapsed', String(this.sidebarCollapsed))
    },
  },
})
