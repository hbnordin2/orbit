<template>
  <div class="landing-page">
    <!-- ===================================================================== -->
    <!-- Hero Section -->
    <!-- ===================================================================== -->
    <section class="hero-section">
      <v-container class="hero-container">
        <v-row align="center" justify="center">
          <v-col cols="12" md="6" class="hero-text">
            <v-chip color="indigo" variant="tonal" class="mb-4" prepend-icon="mdi-rocket-launch">
              Now in Public Beta
            </v-chip>
            <h1 class="text-h2 text-md-h1 font-weight-bold mb-4">
              Customer Intelligence,
              <span class="text-gradient">Reimagined</span>
            </h1>
            <p class="text-h6 text-medium-emphasis mb-8" style="max-width: 520px">
              Track who you're talking to, what they're saying, and what they want.
              Dovetail meets CRM meets AI — powered by every conversation.
            </p>
            <div class="d-flex ga-4 flex-wrap">
              <v-btn
                size="x-large"
                color="indigo"
                rounded="lg"
                to="/login"
                prepend-icon="mdi-arrow-right"
              >
                Get Started Free
              </v-btn>
              <v-btn
                size="x-large"
                variant="outlined"
                color="white"
                rounded="lg"
                href="#features"
                prepend-icon="mdi-play-circle-outline"
              >
                Watch Demo
              </v-btn>
            </div>
          </v-col>
          <v-col cols="12" md="6" class="d-flex justify-center">
            <div class="globe-wrapper">
              <canvas
                ref="globeCanvasRef"
                width="600"
                height="600"
                class="globe-canvas"
              />
            </div>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- ===================================================================== -->
    <!-- Stats Bar -->
    <!-- ===================================================================== -->
    <section
      ref="statsRef"
      class="stats-section"
      :class="{ 'fade-in-up': statsVisible }"
    >
      <v-container>
        <v-row justify="center">
          <v-col
            v-for="stat in stats"
            :key="stat.label"
            cols="4"
            md="4"
            class="text-center"
          >
            <div class="text-h3 text-md-h2 font-weight-bold text-indigo-lighten-1">
              {{ stat.value }}
            </div>
            <div class="text-body-1 text-medium-emphasis">{{ stat.label }}</div>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- ===================================================================== -->
    <!-- Features Grid -->
    <!-- ===================================================================== -->
    <section id="features" class="features-section">
      <v-container>
        <div class="text-center mb-12">
          <h2 class="text-h3 font-weight-bold mb-3">Everything You Need</h2>
          <p class="text-h6 text-medium-emphasis mx-auto" style="max-width: 600px">
            One platform to capture, organize, and act on customer intelligence
          </p>
        </div>
        <v-row>
          <v-col
            v-for="(feature, idx) in features"
            :key="feature.title"
            cols="12"
            sm="6"
            md="4"
          >
            <div
              ref="featureRefs"
              class="feature-card-wrapper"
              :class="{ 'fade-in-up': featureVisible[idx] }"
            >
              <v-card
                class="feature-card pa-6"
                variant="outlined"
                rounded="xl"
                color="surface-variant"
              >
                <v-icon :icon="feature.icon" size="48" color="indigo-lighten-1" class="mb-4" />
                <h3 class="text-h6 font-weight-bold mb-2">{{ feature.title }}</h3>
                <p class="text-body-2 text-medium-emphasis">{{ feature.description }}</p>
              </v-card>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- ===================================================================== -->
    <!-- Testimonials Carousel -->
    <!-- ===================================================================== -->
    <section class="testimonials-section">
      <v-container>
        <div class="text-center mb-10">
          <h2 class="text-h3 font-weight-bold mb-3">Loved by Teams</h2>
          <p class="text-h6 text-medium-emphasis">What our early adopters are saying</p>
        </div>
        <v-row justify="center">
          <v-col cols="12" md="10" lg="8">
            <v-carousel
              v-model="testimonialIndex"
              hide-delimiters
              show-arrows="hover"
              height="320"
              cycle
              :interval="6000"
            >
              <v-carousel-item
                v-for="testimonial in testimonials"
                :key="testimonial.name"
              >
                <div class="d-flex flex-column align-center justify-center fill-height pa-8 text-center">
                  <v-avatar size="72" class="mb-4">
                    <v-img :src="testimonial.avatar" :alt="testimonial.name" />
                  </v-avatar>
                  <p class="text-h6 font-italic mb-4" style="max-width: 600px">
                    "{{ testimonial.quote }}"
                  </p>
                  <div class="text-subtitle-1 font-weight-bold">{{ testimonial.name }}</div>
                  <div class="text-body-2 text-medium-emphasis">
                    {{ testimonial.title }} at {{ testimonial.company }}
                  </div>
                </div>
              </v-carousel-item>
            </v-carousel>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- ===================================================================== -->
    <!-- Pricing Table -->
    <!-- ===================================================================== -->
    <section id="pricing" class="pricing-section">
      <v-container>
        <div class="text-center mb-12">
          <h2 class="text-h3 font-weight-bold mb-3">Simple Pricing</h2>
          <p class="text-h6 text-medium-emphasis">Start free. Scale as you grow.</p>
        </div>
        <v-row justify="center">
          <v-col
            v-for="plan in pricingPlans"
            :key="plan.name"
            cols="12"
            sm="6"
            md="4"
          >
            <v-card
              class="pricing-card pa-6 d-flex flex-column"
              :class="{ 'pricing-card--featured': plan.featured }"
              rounded="xl"
              :variant="plan.featured ? 'elevated' : 'outlined'"
              :elevation="plan.featured ? 12 : 0"
              :color="plan.featured ? 'indigo-darken-3' : undefined"
              height="100%"
            >
              <v-chip
                v-if="plan.featured"
                color="amber"
                size="small"
                class="align-self-start mb-3"
              >
                Most Popular
              </v-chip>
              <h3 class="text-h5 font-weight-bold mb-1">{{ plan.name }}</h3>
              <div class="text-h3 font-weight-bold my-3">
                {{ plan.price }}
                <span v-if="plan.period" class="text-body-1 text-medium-emphasis font-weight-regular">
                  /{{ plan.period }}
                </span>
              </div>
              <p class="text-body-2 text-medium-emphasis mb-6">{{ plan.description }}</p>
              <v-divider class="mb-4" />
              <v-list density="compact" bg-color="transparent" class="flex-grow-1">
                <v-list-item
                  v-for="feat in plan.features"
                  :key="feat"
                  :title="feat"
                  prepend-icon="mdi-check-circle"
                  class="px-0"
                />
              </v-list>
              <v-btn
                :color="plan.featured ? 'white' : 'indigo'"
                :variant="plan.featured ? 'flat' : 'outlined'"
                size="large"
                block
                rounded="lg"
                class="mt-4"
                :to="plan.cta === 'Contact Sales' ? undefined : '/login'"
              >
                {{ plan.cta }}
              </v-btn>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- ===================================================================== -->
    <!-- CTA Section -->
    <!-- ===================================================================== -->
    <section class="cta-section">
      <v-container>
        <v-card
          class="cta-card pa-12 text-center"
          rounded="xl"
          color="indigo-darken-3"
          variant="elevated"
          elevation="16"
        >
          <h2 class="text-h3 font-weight-bold mb-4">
            Ready to Understand Your Customers?
          </h2>
          <p class="text-h6 text-medium-emphasis mb-8 mx-auto" style="max-width: 520px">
            Join 80+ companies using Orbit to turn every conversation into actionable intelligence.
          </p>
          <div class="d-flex ga-4 justify-center flex-wrap">
            <v-btn
              size="x-large"
              color="white"
              variant="flat"
              rounded="lg"
              to="/login"
              prepend-icon="mdi-rocket-launch"
            >
              Start Free Trial
            </v-btn>
            <v-btn
              size="x-large"
              variant="outlined"
              color="white"
              rounded="lg"
              prepend-icon="mdi-calendar"
            >
              Book a Demo
            </v-btn>
          </div>
        </v-card>
      </v-container>
    </section>

    <!-- ===================================================================== -->
    <!-- Footer -->
    <!-- ===================================================================== -->
    <footer class="landing-footer">
      <v-container>
        <v-row align="center" justify="space-between">
          <v-col cols="12" md="4">
            <div class="d-flex align-center ga-2 mb-2">
              <v-icon icon="mdi-orbit" size="28" color="indigo-lighten-1" />
              <span class="text-h6 font-weight-bold">Orbit</span>
            </div>
            <p class="text-body-2 text-medium-emphasis">
              Customer intelligence for modern teams.
            </p>
          </v-col>
          <v-col cols="12" md="4" class="text-md-right">
            <div class="d-flex ga-4 justify-md-end">
              <v-btn variant="text" size="small" color="grey">Privacy</v-btn>
              <v-btn variant="text" size="small" color="grey">Terms</v-btn>
              <v-btn variant="text" size="small" color="grey">Docs</v-btn>
            </div>
            <p class="text-body-2 text-medium-emphasis mt-2">
              &copy; {{ new Date().getFullYear() }} Orbit. All rights reserved.
            </p>
          </v-col>
        </v-row>
      </v-container>
    </footer>
  </div>
</template>

<script setup lang="ts">
import createGlobe from 'cobe'
import { useIntersectionObserver } from '@vueuse/core'

definePageMeta({
  layout: false,
})

useHead({
  title: 'Orbit — Customer Intelligence Platform',
})

// ---------------------------------------------------------------------------
// Globe
// ---------------------------------------------------------------------------
const globeCanvasRef = ref<HTMLCanvasElement | null>(null)
let globeInstance: ReturnType<typeof createGlobe> | null = null

onMounted(() => {
  if (!globeCanvasRef.value) return

  let phi = 0
  globeInstance = createGlobe(globeCanvasRef.value, {
    devicePixelRatio: 2,
    width: 600 * 2,
    height: 600 * 2,
    phi: 0,
    theta: 0.25,
    dark: 1,
    diffuse: 1.2,
    mapSamples: 16000,
    mapBrightness: 6,
    baseColor: [0.3, 0.3, 0.5],
    markerColor: [0.39, 0.4, 0.95],
    glowColor: [0.27, 0.27, 0.55],
    markers: [
      { location: [37.7749, -122.4194], size: 0.06 },
      { location: [51.5074, -0.1278], size: 0.06 },
      { location: [48.8566, 2.3522], size: 0.05 },
      { location: [35.6762, 139.6503], size: 0.05 },
      { location: [1.3521, 103.8198], size: 0.05 },
      { location: [-33.8688, 151.2093], size: 0.04 },
      { location: [52.52, 13.405], size: 0.04 },
      { location: [55.7558, 37.6173], size: 0.03 },
      { location: [19.076, 72.8777], size: 0.05 },
      { location: [-23.5505, -46.6333], size: 0.04 },
    ],
    onRender: (state) => {
      state.phi = phi
      phi += 0.003
    },
  })
})

onUnmounted(() => {
  globeInstance?.destroy()
})

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------
const stats = [
  { value: '80+', label: 'Companies' },
  { value: '150+', label: 'Conversations' },
  { value: '400+', label: 'Insights' },
]

const statsRef = ref<HTMLElement | null>(null)
const statsVisible = ref(false)

useIntersectionObserver(statsRef, ([entry]) => {
  if (entry?.isIntersecting) statsVisible.value = true
})

// ---------------------------------------------------------------------------
// Features
// ---------------------------------------------------------------------------
const features = [
  {
    icon: 'mdi-earth',
    title: 'Globe View',
    description: 'Visualize your entire customer base on an interactive 3D globe. See where your customers are, color-coded by health score.',
  },
  {
    icon: 'mdi-robot-outline',
    title: 'AI Insights',
    description: 'Ask questions about your customers in natural language. Get instant answers backed by real conversations and data.',
  },
  {
    icon: 'mdi-text-box-search-outline',
    title: 'Transcript Analysis',
    description: 'Automatically extract key quotes, sentiment, action items, and topics from every meeting and call transcript.',
  },
  {
    icon: 'mdi-bulletin-board',
    title: 'Feedback Board',
    description: 'Kanban-style feedback management. Drag features from request to shipped. Prioritize with impact and effort scores.',
  },
  {
    icon: 'mdi-note-edit-outline',
    title: 'Rich Notes',
    description: 'Full-featured editor with @mentions, markdown, images, and tags. Link notes to customers and conversations.',
  },
  {
    icon: 'mdi-folder-multiple-image',
    title: 'Media Library',
    description: 'Upload screenshots, recordings, and documents. Organize by customer and tag. Preview everything in a lightbox.',
  },
]

const featureRefs = ref<HTMLElement[]>([])
const featureVisible = reactive<boolean[]>(Array(6).fill(false))

onMounted(() => {
  featureRefs.value.forEach((el, idx) => {
    useIntersectionObserver(ref(el), ([entry]) => {
      if (entry?.isIntersecting) featureVisible[idx] = true
    })
  })
})

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------
const testimonialIndex = ref(0)

const testimonials = [
  {
    name: 'Sarah Chen',
    title: 'VP of Customer Success',
    company: 'Streamline AI',
    avatar: 'https://i.pravatar.cc/150?img=32',
    quote: 'Orbit completely transformed how we track customer sentiment. We went from spreadsheets to a living intelligence hub in a week. The AI insights alone saved us 10 hours per week.',
  },
  {
    name: 'Marcus Rivera',
    title: 'Head of Product',
    company: 'DataForge',
    avatar: 'https://i.pravatar.cc/150?img=12',
    quote: 'The feedback kanban and feature radar are game-changers. We finally have a single source of truth for what customers actually want, backed by real conversation data.',
  },
  {
    name: 'Emma Johansson',
    title: 'CEO',
    company: 'NordTech Solutions',
    avatar: 'https://i.pravatar.cc/150?img=45',
    quote: 'I love the globe view — it makes every board meeting more impactful. Being able to see our global footprint with health scores at a glance is incredibly powerful.',
  },
]

// ---------------------------------------------------------------------------
// Pricing
// ---------------------------------------------------------------------------
const pricingPlans = [
  {
    name: 'Free',
    price: '$0',
    period: 'month',
    description: 'For small teams getting started with customer tracking.',
    featured: false,
    cta: 'Get Started',
    features: [
      'Up to 10 customers',
      '50 conversations / month',
      'Basic AI summaries',
      'Notes & feedback board',
      '1 team member',
    ],
  },
  {
    name: 'Pro',
    price: '$49',
    period: 'month',
    description: 'For growing teams that need deeper insights.',
    featured: true,
    cta: 'Start Free Trial',
    features: [
      'Unlimited customers',
      'Unlimited conversations',
      'Advanced AI insights & chat',
      'Granola & Attio integrations',
      'Feature radar & reports',
      '10 team members',
      'Priority support',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: null,
    description: 'For large organizations with custom requirements.',
    featured: false,
    cta: 'Contact Sales',
    features: [
      'Everything in Pro',
      'SSO / SAML',
      'Audit log & compliance',
      'Custom integrations',
      'Dedicated success manager',
      'SLA guarantee',
      'Unlimited team members',
    ],
  },
]
</script>

<style lang="scss" scoped>
.landing-page {
  background: linear-gradient(180deg, #0a0a1a 0%, #111128 40%, #0d0d20 100%);
  color: white;
  min-height: 100vh;
  overflow-x: hidden;
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------
.hero-section {
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding-top: 80px;
  padding-bottom: 40px;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    width: 800px;
    height: 800px;
    transform: translateX(-50%);
    background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%);
    pointer-events: none;
  }
}

.hero-container {
  position: relative;
  z-index: 1;
}

.text-gradient {
  background: linear-gradient(135deg, #818cf8, #6366f1, #a78bfa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.globe-wrapper {
  position: relative;
  width: 100%;
  max-width: 500px;
}

.globe-canvas {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  border-radius: 50%;
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------
.stats-section {
  padding: 60px 0;
  background: rgba(99, 102, 241, 0.05);
  border-top: 1px solid rgba(99, 102, 241, 0.1);
  border-bottom: 1px solid rgba(99, 102, 241, 0.1);
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 0.8s ease, transform 0.8s ease;

  &.fade-in-up {
    opacity: 1;
    transform: translateY(0);
  }
}

// ---------------------------------------------------------------------------
// Features
// ---------------------------------------------------------------------------
.features-section {
  padding: 100px 0;
}

.feature-card-wrapper {
  opacity: 0;
  transform: translateY(40px);
  transition: opacity 0.6s ease, transform 0.6s ease;

  &.fade-in-up {
    opacity: 1;
    transform: translateY(0);
  }
}

.feature-card {
  height: 100%;
  background: rgba(255, 255, 255, 0.03) !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
  transition: border-color 0.3s ease, transform 0.3s ease;

  &:hover {
    border-color: rgba(99, 102, 241, 0.4) !important;
    transform: translateY(-4px);
  }
}

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------
.testimonials-section {
  padding: 100px 0;
  background: rgba(99, 102, 241, 0.03);
}

// ---------------------------------------------------------------------------
// Pricing
// ---------------------------------------------------------------------------
.pricing-section {
  padding: 100px 0;
}

.pricing-card {
  background: rgba(255, 255, 255, 0.03) !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-4px);
  }

  &--featured {
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.3), rgba(79, 70, 229, 0.2)) !important;
    border-color: rgba(99, 102, 241, 0.5) !important;
  }
}

// ---------------------------------------------------------------------------
// CTA
// ---------------------------------------------------------------------------
.cta-section {
  padding: 80px 0;
}

.cta-card {
  background: linear-gradient(135deg, #312e81, #3730a3, #4338ca) !important;
}

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------
.landing-footer {
  padding: 40px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}
</style>
