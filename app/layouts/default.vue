<template>
  <v-app :theme="appStore.theme">
    <!-- ================================================================= -->
    <!-- Header                                                            -->
    <!-- ================================================================= -->
    <v-app-bar
      color="transparent"
      flat
      class="marketing-header"
    >
      <v-container class="d-flex align-center justify-space-between">
        <!-- Logo -->
        <NuxtLink to="/" class="d-flex align-center text-decoration-none">
          <v-icon icon="mdi-orbit" size="32" color="primary" class="mr-2" />
          <span class="text-h6 font-weight-bold gradient-text">Orbit</span>
        </NuxtLink>

        <!-- Navigation links (desktop) -->
        <div class="d-none d-md-flex align-center ga-2">
          <v-btn variant="text" to="/#features">Features</v-btn>
          <v-btn variant="text" to="/#pricing">Pricing</v-btn>
          <v-btn variant="text" to="/#testimonials">Testimonials</v-btn>
          <v-divider vertical class="mx-2" />
          <v-btn variant="text" to="/login">Log in</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            to="/login"
          >
            Get started
          </v-btn>
        </div>

        <!-- Mobile menu -->
        <v-btn
          icon="mdi-menu"
          variant="text"
          class="d-md-none"
          @click="mobileMenu = !mobileMenu"
        />
      </v-container>
    </v-app-bar>

    <!-- Mobile drawer -->
    <v-navigation-drawer
      v-model="mobileMenu"
      location="right"
      temporary
      class="d-md-none"
    >
      <v-list nav>
        <v-list-item to="/#features" title="Features" prepend-icon="mdi-star-outline" />
        <v-list-item to="/#pricing" title="Pricing" prepend-icon="mdi-tag-outline" />
        <v-list-item to="/#testimonials" title="Testimonials" prepend-icon="mdi-format-quote-open" />
        <v-divider class="my-2" />
        <v-list-item to="/login" title="Log in" prepend-icon="mdi-login" />
        <v-list-item to="/login" title="Get started" prepend-icon="mdi-rocket-launch-outline" />
      </v-list>
    </v-navigation-drawer>

    <!-- ================================================================= -->
    <!-- Main content                                                      -->
    <!-- ================================================================= -->
    <v-main>
      <slot />
    </v-main>

    <!-- ================================================================= -->
    <!-- Footer                                                            -->
    <!-- ================================================================= -->
    <v-footer class="marketing-footer pa-8">
      <v-container>
        <v-row>
          <!-- Brand -->
          <v-col cols="12" md="4">
            <div class="d-flex align-center mb-4">
              <v-icon icon="mdi-orbit" size="28" color="primary" class="mr-2" />
              <span class="text-h6 font-weight-bold">Orbit</span>
            </div>
            <p class="text-body-2 text-medium-emphasis" style="max-width: 280px;">
              Customer intelligence platform for teams that talk to customers.
            </p>
          </v-col>

          <!-- Product links -->
          <v-col cols="6" md="2">
            <p class="text-overline mb-3">Product</p>
            <div class="d-flex flex-column ga-2">
              <NuxtLink to="/#features" class="text-body-2 text-medium-emphasis">Features</NuxtLink>
              <NuxtLink to="/#pricing" class="text-body-2 text-medium-emphasis">Pricing</NuxtLink>
              <NuxtLink to="/#testimonials" class="text-body-2 text-medium-emphasis">Testimonials</NuxtLink>
            </div>
          </v-col>

          <!-- Company links -->
          <v-col cols="6" md="2">
            <p class="text-overline mb-3">Company</p>
            <div class="d-flex flex-column ga-2">
              <NuxtLink to="/about" class="text-body-2 text-medium-emphasis">About</NuxtLink>
              <NuxtLink to="/blog" class="text-body-2 text-medium-emphasis">Blog</NuxtLink>
              <NuxtLink to="/careers" class="text-body-2 text-medium-emphasis">Careers</NuxtLink>
            </div>
          </v-col>

          <!-- Legal links -->
          <v-col cols="6" md="2">
            <p class="text-overline mb-3">Legal</p>
            <div class="d-flex flex-column ga-2">
              <NuxtLink to="/privacy" class="text-body-2 text-medium-emphasis">Privacy</NuxtLink>
              <NuxtLink to="/terms" class="text-body-2 text-medium-emphasis">Terms</NuxtLink>
            </div>
          </v-col>

          <!-- Social links -->
          <v-col cols="6" md="2">
            <p class="text-overline mb-3">Connect</p>
            <div class="d-flex ga-1">
              <v-btn icon="mdi-twitter" size="small" variant="text" />
              <v-btn icon="mdi-github" size="small" variant="text" />
              <v-btn icon="mdi-linkedin" size="small" variant="text" />
            </div>
          </v-col>
        </v-row>

        <v-divider class="my-6" />

        <div class="d-flex flex-column flex-sm-row align-center justify-space-between">
          <p class="text-body-2 text-medium-emphasis">
            &copy; {{ new Date().getFullYear() }} Orbit. All rights reserved.
          </p>
          <v-btn
            :icon="appStore.isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
            size="small"
            variant="text"
            @click="appStore.toggleTheme()"
          />
        </div>
      </v-container>
    </v-footer>
  </v-app>
</template>

<script setup lang="ts">
const appStore = useAppStore()
const mobileMenu = ref(false)
</script>

<style scoped lang="scss">
.marketing-header {
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.marketing-footer {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
