<template>
  <div class="login-page">
    <!-- Background decorative elements -->
    <div class="login-bg-orb login-bg-orb--1" />
    <div class="login-bg-orb login-bg-orb--2" />

    <v-container class="fill-height" fluid>
      <v-row align="center" justify="center" class="fill-height">
        <v-col cols="12" sm="8" md="5" lg="4" xl="3">
          <v-card
            class="login-card pa-8"
            rounded="xl"
            variant="elevated"
            elevation="24"
          >
            <!-- Logo & Heading -->
            <div class="text-center mb-8">
              <div class="d-flex align-center justify-center ga-3 mb-6">
                <v-avatar color="indigo" size="52" rounded="lg">
                  <v-icon icon="mdi-orbit" size="32" color="white" />
                </v-avatar>
              </div>
              <h1 class="text-h5 font-weight-bold mb-2">Sign in to Orbit</h1>
              <p class="text-body-2 text-medium-emphasis">
                Customer intelligence platform for your team
              </p>
            </div>

            <!-- Divider -->
            <v-divider class="mb-6" />

            <!-- Auth0 Login Button -->
            <v-btn
              color="indigo"
              size="x-large"
              block
              rounded="lg"
              class="mb-6 text-none"
              prepend-icon="mdi-shield-lock-outline"
              :loading="isLoading"
              @click="handleLogin"
            >
              Continue with Auth0
            </v-btn>

            <!-- Error Alert -->
            <v-alert
              v-if="loginError"
              type="error"
              variant="tonal"
              closable
              class="mb-4"
              @click:close="loginError = null"
            >
              {{ loginError }}
            </v-alert>

            <!-- Terms -->
            <p class="text-caption text-medium-emphasis text-center mb-6">
              By signing in, you agree to our
              <a href="#" class="text-indigo-lighten-1">Terms of Service</a>
              and
              <a href="#" class="text-indigo-lighten-1">Privacy Policy</a>.
            </p>

            <v-divider class="mb-4" />

            <!-- Contact Sales -->
            <div class="text-center">
              <p class="text-body-2 text-medium-emphasis">
                Don't have an account?
                <a
                  href="mailto:sales@orbit.dev"
                  class="text-indigo-lighten-1 font-weight-medium text-decoration-none"
                >
                  Contact sales
                </a>
              </p>
            </div>
          </v-card>

          <!-- Back to home link -->
          <div class="text-center mt-6">
            <v-btn
              variant="text"
              color="grey"
              size="small"
              to="/"
              prepend-icon="mdi-arrow-left"
            >
              Back to home
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false,
})

useHead({
  title: 'Sign In',
})

const { isAuthenticated, loginWithRedirect } = useAuth()
const isLoading = ref(false)
const loginError = ref<string | null>(null)

// If already authenticated, redirect to dashboard
watch(isAuthenticated, (authed) => {
  if (authed) navigateTo('/dashboard')
}, { immediate: true })

async function handleLogin() {
  isLoading.value = true
  loginError.value = null

  try {
    await loginWithRedirect({
      appState: { target: '/dashboard' },
    })
  } catch (err: unknown) {
    loginError.value = err instanceof Error ? err.message : 'Login failed. Please try again.'
    isLoading.value = false
  }
}

</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a1a 0%, #111128 50%, #1a1040 100%);
  position: relative;
  overflow: hidden;
}

.login-bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  pointer-events: none;

  &--1 {
    top: -200px;
    right: -100px;
    width: 500px;
    height: 500px;
    background: rgba(99, 102, 241, 0.15);
  }

  &--2 {
    bottom: -150px;
    left: -100px;
    width: 400px;
    height: 400px;
    background: rgba(139, 92, 246, 0.1);
  }
}

.login-card {
  background: rgba(30, 30, 50, 0.9) !important;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.06);
}
</style>
