import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  // ---------------------------------------------------------------------------
  // Dev tools
  // ---------------------------------------------------------------------------
  devtools: { enabled: true },

  // ---------------------------------------------------------------------------
  // SSR
  // ---------------------------------------------------------------------------
  ssr: true,

  // ---------------------------------------------------------------------------
  // Modules
  // ---------------------------------------------------------------------------
  modules: [
    // Vuetify — handled via vite plugin, but we still register the module hook
    (_options, nuxt) => {
      nuxt.hooks.hook('vite:extendConfig', (config) => {
        config.plugins!.push(
          vuetify({
            autoImport: true,
            styles: { configFile: 'assets/scss/_variables.scss' },
          }),
        )
      })
    },
    '@pinia/nuxt',
    '@vee-validate/nuxt',
    '@nuxt/image',
    '@nuxtjs/i18n',
  ],

  // ---------------------------------------------------------------------------
  // i18n configuration
  // ---------------------------------------------------------------------------
  i18n: {
    lazy: true,
    langDir: 'locales/',
    defaultLocale: 'en',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'en', language: 'en-US', file: 'en.json', name: 'English' },
      { code: 'es', language: 'es-ES', file: 'es.json', name: 'Espanol' },
      { code: 'fr', language: 'fr-FR', file: 'fr.json', name: 'Francais' },
      { code: 'de', language: 'de-DE', file: 'de.json', name: 'Deutsch' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'orbit_i18n',
      redirectOn: 'root',
    },
  },

  // ---------------------------------------------------------------------------
  // Runtime config — populated by NUXT_PUBLIC_* env vars
  // ---------------------------------------------------------------------------
  runtimeConfig: {
    // Server-only keys (not exposed to the client)
    // (none yet)

    // Public keys available on both server & client
    public: {
      restApiUrl: 'http://localhost:4020',
      graphqlApiUrl: 'http://localhost:4020/graphql',
      wsApiUrl: 'ws://localhost:4020/ws',
      sseUrl: 'http://localhost:4020/sse',
      auth0Domain: '',
      auth0ClientId: '',
      appUrl: 'http://localhost:3000',
      devAuth: '',
    },
  },

  // ---------------------------------------------------------------------------
  // CSS / SCSS
  // ---------------------------------------------------------------------------
  css: [
    'vuetify/styles',
    '@mdi/font/css/materialdesignicons.css',
    '~/assets/scss/main.scss',
  ],

  // ---------------------------------------------------------------------------
  // Vite
  // ---------------------------------------------------------------------------
  vite: {
    vue: {
      template: {
        transformAssetUrls,
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "~/assets/scss/_variables" as *;\n',
        },
      },
    },
  },

  // ---------------------------------------------------------------------------
  // Build
  // ---------------------------------------------------------------------------
  build: {
    transpile: ['vuetify'],
  },

  // ---------------------------------------------------------------------------
  // App head
  // ---------------------------------------------------------------------------
  app: {
    head: {
      titleTemplate: '%s | Orbit',
      title: 'Orbit — Customer Intelligence Platform',
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      htmlAttrs: { lang: 'en' },
      meta: [
        {
          name: 'description',
          content:
            'Customer intelligence platform for teams that talk to customers. Track conversations, feedback, and feature requests — powered by AI.',
        },
        { name: 'theme-color', content: '#6366f1' },
        { property: 'og:title', content: 'Orbit — Customer Intelligence Platform' },
        {
          property: 'og:description',
          content:
            'Track who you\'re talking to, what they\'re saying, and what they want. Dovetail meets CRM meets AI.',
        },
        { property: 'og:type', content: 'website' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap',
        },
      ],
    },
  },

  // ---------------------------------------------------------------------------
  // Image module
  // ---------------------------------------------------------------------------
  image: {
    quality: 80,
    formats: ['avif', 'webp'],
  },
})
