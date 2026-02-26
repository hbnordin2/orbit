<template>
  <Teleport to="body">
    <Transition name="slide-up">
      <div v-if="showBanner" class="cookie-banner">
        <v-card class="cookie-card" variant="flat" elevation="8">
          <v-card-text class="d-flex align-center justify-space-between flex-wrap ga-4 pa-4">
            <div class="d-flex align-center ga-3 flex-grow-1">
              <v-icon icon="mdi-cookie" size="24" color="amber" />
              <p class="text-body-2 mb-0">
                We use cookies to enhance your experience. By continuing to visit this site,
                you agree to our use of cookies.
                <a href="#" class="text-primary">Learn more</a>
              </p>
            </div>
            <div class="d-flex ga-2 flex-shrink-0">
              <v-btn
                variant="outlined"
                size="small"
                @click="decline"
              >
                Decline
              </v-btn>
              <v-btn
                color="primary"
                variant="flat"
                size="small"
                @click="accept"
              >
                Accept All
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const showBanner = ref(false)

onMounted(() => {
  const consent = localStorage.getItem('orbit-cookie-consent')
  if (!consent) {
    setTimeout(() => {
      showBanner.value = true
    }, 2000)
  }
})

function accept() {
  localStorage.setItem('orbit-cookie-consent', 'accepted')
  showBanner.value = false
}

function decline() {
  localStorage.setItem('orbit-cookie-consent', 'declined')
  showBanner.value = false
}
</script>

<style scoped lang="scss">
.cookie-banner {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 9998;
  padding: 16px;
}

.cookie-card {
  max-width: 900px;
  margin: 0 auto;
  background: #1e1e2e !important;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.4s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>
