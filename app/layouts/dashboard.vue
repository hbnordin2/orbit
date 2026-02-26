<template>
  <v-app :theme="appStore.theme">
    <!-- ================================================================= -->
    <!-- Sidebar navigation drawer                                         -->
    <!-- ================================================================= -->
    <v-navigation-drawer
      v-model="drawerOpen"
      :rail="appStore.sidebarCollapsed && !mobile"
      :permanent="!mobile"
      :temporary="mobile"
      :width="240"
      :rail-width="56"
      class="sidebar"
    >
      <!-- Logo -->
      <div class="sidebar-logo d-flex align-center" :class="{ 'justify-center': appStore.sidebarCollapsed && !mobile }">
        <v-icon
          icon="mdi-orbit"
          size="24"
          color="#36A2EF"
          class="flex-shrink-0"
        />
        <span
          v-if="!appStore.sidebarCollapsed || mobile"
          class="sidebar-logo-text ml-3"
        >
          Orbit
        </span>
      </div>

      <!-- Navigation sections -->
      <v-list nav class="sidebar-nav px-2 pt-2" :lines="false">
        <!-- OVERVIEW -->
        <div v-if="!appStore.sidebarCollapsed || mobile" class="nav-group-header">
          Overview
        </div>
        <v-list-item
          v-for="item in overviewItems"
          :key="item.to"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          :active="isActiveRoute(item.to)"
          rounded="0"
          class="nav-item"
          :class="{ 'nav-item--active': isActiveRoute(item.to) }"
        />

        <!-- RESEARCH -->
        <div v-if="!appStore.sidebarCollapsed || mobile" class="nav-group-header mt-4">
          Research
        </div>
        <v-list-item
          v-for="item in researchItems"
          :key="item.to"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          :active="isActiveRoute(item.to)"
          rounded="0"
          class="nav-item"
          :class="{ 'nav-item--active': isActiveRoute(item.to) }"
        />

        <!-- INTELLIGENCE -->
        <div v-if="!appStore.sidebarCollapsed || mobile" class="nav-group-header mt-4">
          Intelligence
        </div>
        <v-list-item
          v-for="item in intelligenceItems"
          :key="item.to"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          :active="isActiveRoute(item.to)"
          rounded="0"
          class="nav-item"
          :class="{ 'nav-item--active': isActiveRoute(item.to) }"
        />

        <!-- WORKSPACE -->
        <div v-if="!appStore.sidebarCollapsed || mobile" class="nav-group-header mt-4">
          Workspace
        </div>
        <v-list-item
          v-for="item in workspaceItems"
          :key="item.to"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          :active="isActiveRoute(item.to)"
          rounded="0"
          class="nav-item"
          :class="{ 'nav-item--active': isActiveRoute(item.to) }"
        />
      </v-list>

      <!-- User area at bottom of sidebar -->
      <template #append>
        <div class="sidebar-user-area">
          <v-divider class="mx-3 mb-2" style="border-color: rgba(255,255,255,0.06);" />
          <div
            v-if="!appStore.sidebarCollapsed || mobile"
            class="d-flex align-center px-3 py-2"
          >
            <v-avatar size="28" color="rgba(255,255,255,0.1)">
              <v-img v-if="authUser?.picture" :src="String(authUser.picture)" />
              <v-icon v-else icon="mdi-account" size="16" />
            </v-avatar>
            <div class="ml-2 overflow-hidden" style="min-width: 0;">
              <div class="sidebar-user-name text-truncate">
                {{ authUser?.name || 'User' }}
              </div>
              <div class="sidebar-user-email text-truncate">
                {{ authUser?.email || '' }}
              </div>
            </div>
            <v-spacer />
            <v-btn
              icon="mdi-logout"
              variant="text"
              size="x-small"
              class="sidebar-logout-btn ml-1"
              @click="onLogout"
            />
          </div>
          <div
            v-else
            class="d-flex justify-center py-2"
          >
            <v-btn
              icon="mdi-logout"
              variant="text"
              size="x-small"
              class="sidebar-logout-btn"
              @click="onLogout"
            />
          </div>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- ================================================================= -->
    <!-- Top app bar                                                       -->
    <!-- ================================================================= -->
    <v-app-bar
      flat
      :height="48"
      class="topbar"
    >
      <!-- Sidebar toggle -->
      <v-btn
        :icon="mobile ? 'mdi-menu' : (appStore.sidebarCollapsed ? 'mdi-menu' : 'mdi-menu-open')"
        variant="text"
        size="small"
        class="ml-1"
        @click="onMenuClick"
      />

      <!-- Search -->
      <v-text-field
        v-model="searchQuery"
        prepend-inner-icon="mdi-magnify"
        placeholder="Search..."
        variant="outlined"
        density="compact"
        flat
        hide-details
        single-line
        rounded="lg"
        class="topbar-search mx-3"
        style="max-width: 360px;"
        @keyup.enter="onSearch"
      />

      <v-spacer />

      <!-- Theme toggle -->
      <v-btn
        :icon="appStore.isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
        variant="text"
        size="small"
        @click="toggleTheme"
      />

      <!-- Notifications -->
      <v-btn
        icon
        variant="text"
        size="small"
        class="mx-1"
        @click="notificationsPanel = !notificationsPanel"
      >
        <v-badge
          v-if="appStore.hasNotifications"
          :content="appStore.formattedNotificationsCount"
          color="error"
          floating
        >
          <v-icon>mdi-bell-outline</v-icon>
        </v-badge>
        <v-icon v-else>mdi-bell-outline</v-icon>
      </v-btn>
    </v-app-bar>

    <!-- ================================================================= -->
    <!-- Main content area                                                 -->
    <!-- ================================================================= -->
    <v-main class="content-area">
      <div class="page-container">
        <slot />
      </div>
    </v-main>

    <!-- ================================================================= -->
    <!-- Notifications side panel                                          -->
    <!-- ================================================================= -->
    <v-navigation-drawer
      v-model="notificationsPanel"
      location="right"
      temporary
      :width="360"
    >
      <div class="pa-4">
        <div class="d-flex align-center justify-space-between mb-4">
          <span class="text-h6">Notifications</span>
          <v-btn
            variant="text"
            size="small"
            @click="appStore.resetNotifications()"
          >
            Mark all read
          </v-btn>
        </div>
        <p class="text-body-2 text-medium-emphasis">
          No new notifications.
        </p>
      </div>
    </v-navigation-drawer>
  </v-app>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'
import type { SupportedLocale } from '~/types'

const appStore = useAppStore()
const route = useRoute()
const router = useRouter()
const { logout, user: authUser } = useAuth()

// ---------------------------------------------------------------------------
// Responsive
// ---------------------------------------------------------------------------
const { mobile } = useDisplay()
const drawerOpen = ref(true)

// Close drawer on mobile by default
watch(mobile, (isMobile) => {
  if (isMobile) {
    drawerOpen.value = false
  }
  else {
    drawerOpen.value = true
  }
}, { immediate: true })

// ---------------------------------------------------------------------------
// Navigation items
// ---------------------------------------------------------------------------
const overviewItems = [
  { title: 'Dashboard', icon: 'mdi-view-dashboard-outline', to: '/dashboard' },
]

const researchItems = [
  { title: 'Customers', icon: 'mdi-domain', to: '/dashboard/customers' },
  { title: 'Conversations', icon: 'mdi-message-text-outline', to: '/dashboard/conversations' },
  { title: 'Feedback', icon: 'mdi-comment-text-outline', to: '/dashboard/feedback' },
]

const intelligenceItems = [
  { title: 'Features', icon: 'mdi-star-outline', to: '/dashboard/features' },
  { title: 'Notes', icon: 'mdi-pencil-outline', to: '/dashboard/notes' },
  { title: 'Insights', icon: 'mdi-head-lightbulb-outline', to: '/dashboard/insights' },
  { title: 'Reports', icon: 'mdi-chart-bar', to: '/dashboard/reports' },
  { title: 'Media', icon: 'mdi-image-outline', to: '/dashboard/media' },
]

const workspaceItems = [
  { title: 'Settings', icon: 'mdi-cog-outline', to: '/dashboard/settings' },
]

// ---------------------------------------------------------------------------
// Active route matching
// ---------------------------------------------------------------------------
function isActiveRoute(path: string): boolean {
  // Exact match for dashboard root
  if (path === '/dashboard') {
    return route.path === '/dashboard'
  }
  return route.path.startsWith(path)
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------
const searchQuery = ref('')

function onSearch() {
  if (searchQuery.value.trim()) {
    router.push({ path: '/dashboard/customers', query: { q: searchQuery.value } })
  }
}

// ---------------------------------------------------------------------------
// Locale switching (kept for settings page usage)
// ---------------------------------------------------------------------------
const locales = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Espanol' },
  { code: 'fr', name: 'Francais' },
  { code: 'de', name: 'Deutsch' },
]

function switchLocale(code: string) {
  appStore.setLocale(code as SupportedLocale)
}

// ---------------------------------------------------------------------------
// Theme toggle
// ---------------------------------------------------------------------------
function toggleTheme() {
  appStore.toggleTheme()
  appStore.persist()
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
const notificationsPanel = ref(false)

// ---------------------------------------------------------------------------
// Menu toggle
// ---------------------------------------------------------------------------
function onMenuClick() {
  if (mobile.value) {
    drawerOpen.value = !drawerOpen.value
  }
  else {
    appStore.toggleSidebar()
    appStore.persist()
  }
}

// ---------------------------------------------------------------------------
// Logout
// ---------------------------------------------------------------------------
async function onLogout() {
  await logout({
    logoutParams: {
      returnTo: window.location.origin,
    },
  })
}

// ---------------------------------------------------------------------------
// Hydrate preferences on mount
// ---------------------------------------------------------------------------
onMounted(() => {
  appStore.hydrate()
})
</script>

<style scoped lang="scss">
/* ========================================================================= */
/* Sidebar                                                                   */
/* ========================================================================= */
.sidebar {
  background-color: #1a1b21 !important;
  border-right: 1px solid rgba(255, 255, 255, 0.06) !important;
}

.sidebar-logo {
  height: 48px;
  padding: 0 16px;
}

.sidebar-logo-text {
  font-size: 15px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  letter-spacing: 0.2px;
  white-space: nowrap;
}

/* ========================================================================= */
/* Nav group headers                                                         */
/* ========================================================================= */
.nav-group-header {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: rgba(255, 255, 255, 0.4);
  padding: 6px 16px 4px;
  line-height: 1;
}

/* ========================================================================= */
/* Nav items                                                                 */
/* ========================================================================= */
.nav-item {
  height: 36px !important;
  min-height: 36px !important;
  margin-bottom: 1px;
  border-radius: 0 !important;
  position: relative;
  padding-left: 16px !important;

  :deep(.v-list-item-title) {
    font-size: 13px !important;
    font-weight: 400;
    color: rgba(255, 255, 255, 0.65);
    line-height: 1;
  }

  :deep(.v-list-item__prepend > .v-icon) {
    font-size: 18px;
    color: rgba(255, 255, 255, 0.45);
    margin-inline-end: 12px;
  }

  &:hover {
    background-color: rgba(255, 255, 255, 0.04) !important;
  }

  // Remove default Vuetify active styling
  &.v-list-item--active {
    background-color: transparent !important;

    :deep(.v-list-item__overlay) {
      opacity: 0 !important;
    }
  }
}

.nav-item--active {
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    bottom: 6px;
    width: 3px;
    background-color: #36A2EF;
    border-radius: 0 2px 2px 0;
  }

  :deep(.v-list-item-title) {
    color: #36A2EF !important;
    font-weight: 500;
  }

  :deep(.v-list-item__prepend > .v-icon) {
    color: #36A2EF !important;
  }
}

/* ========================================================================= */
/* Sidebar user area                                                         */
/* ========================================================================= */
.sidebar-user-area {
  padding-bottom: 8px;
}

.sidebar-user-name {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.3;
}

.sidebar-user-email {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.35);
  line-height: 1.3;
}

.sidebar-logout-btn {
  color: rgba(255, 255, 255, 0.35) !important;
  opacity: 0.7;

  &:hover {
    color: rgba(255, 255, 255, 0.7) !important;
    opacity: 1;
  }
}

/* ========================================================================= */
/* Top bar                                                                   */
/* ========================================================================= */
.topbar {
  background-color: #1d1e24 !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}

.topbar-search {
  :deep(.v-field) {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.08);
    font-size: 13px;
    min-height: 32px;
  }

  :deep(.v-field__input) {
    padding-top: 4px;
    padding-bottom: 4px;
    font-size: 13px;
    min-height: 32px;
  }

  :deep(.v-field__prepend-inner) {
    padding-top: 4px;

    .v-icon {
      font-size: 18px;
      opacity: 0.4;
    }
  }

  :deep(.v-field--focused) {
    border-color: rgba(54, 162, 239, 0.4);
  }
}

/* ========================================================================= */
/* Content area                                                              */
/* ========================================================================= */
.content-area {
  background-color: #141519 !important;
}

.page-container {
  padding: 24px;
}

/* ========================================================================= */
/* Sidebar list overrides                                                    */
/* ========================================================================= */
.sidebar-nav {
  :deep(.v-list-subheader) {
    display: none;
  }
}

/* Override rail mode item centering */
:deep(.v-navigation-drawer--rail) {
  .nav-group-header {
    display: none;
  }

  .nav-item {
    padding-left: 0 !important;
    justify-content: center;

    .v-list-item__prepend {
      margin-inline-end: 0;
    }
  }

  .sidebar-logo {
    justify-content: center;
  }
}
</style>
