import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { aliases, mdi } from 'vuetify/iconsets/mdi'

export default defineNuxtPlugin((nuxtApp) => {
  const vuetify = createVuetify({
    ssr: true,
    components,
    directives,
    icons: {
      defaultSet: 'mdi',
      aliases,
      sets: { mdi },
    },
    theme: {
      defaultTheme: 'dark',
      themes: {
        dark: {
          dark: true,
          colors: {
            primary: '#36A2EF',
            secondary: '#F5A35C',
            accent: '#7DE2D1',
            success: '#7DCEA0',
            warning: '#F5A35C',
            error: '#F66D6D',
            info: '#7DE2D1',
            surface: '#1d1e24',
            background: '#141519',
            'on-surface': '#dfe1e6',
            'on-background': '#dfe1e6',
            'on-primary': '#ffffff',
            'on-secondary': '#141519',
            'surface-variant': '#25262d',
            'surface-bright': '#2c2f3a',
            'surface-light': '#343741',
          },
        },
        light: {
          dark: false,
          colors: {
            primary: '#0077CC',
            secondary: '#D96A0B',
            accent: '#00B3A4',
            success: '#00B3A4',
            warning: '#D96A0B',
            error: '#BD271E',
            info: '#0077CC',
            surface: '#ffffff',
            background: '#f5f7fa',
            'on-surface': '#1a1c21',
            'on-background': '#1a1c21',
            'on-primary': '#ffffff',
            'on-secondary': '#ffffff',
            'surface-variant': '#f0f2f5',
            'surface-bright': '#ffffff',
            'surface-light': '#d3dae6',
          },
        },
      },
    },
    defaults: {
      global: {
        density: 'compact',
        ripple: false,
      },
      VCard: {
        rounded: 'md',
        elevation: 0,
        variant: 'flat',
      },
      VBtn: {
        rounded: 'md',
        variant: 'flat',
        density: 'comfortable',
      },
      VTextField: {
        variant: 'outlined',
        density: 'compact',
        color: 'primary',
        hideDetails: 'auto',
      },
      VSelect: {
        variant: 'outlined',
        density: 'compact',
        color: 'primary',
        hideDetails: 'auto',
      },
      VTextarea: {
        variant: 'outlined',
        density: 'compact',
        color: 'primary',
        hideDetails: 'auto',
      },
      VAutocomplete: {
        variant: 'outlined',
        density: 'compact',
        color: 'primary',
        hideDetails: 'auto',
      },
      VChip: {
        rounded: 'md',
        size: 'small',
        variant: 'flat',
      },
      VList: {
        density: 'compact',
        rounded: 'md',
      },
      VListItem: {
        rounded: 'md',
      },
      VNavigationDrawer: {
        elevation: 0,
      },
      VAppBar: {
        elevation: 0,
        density: 'compact',
      },
      VTab: {
        density: 'comfortable',
      },
      VDataTable: {
        density: 'compact',
      },
      VToolbar: {
        elevation: 0,
        density: 'compact',
      },
      VDialog: {
        maxWidth: 560,
      },
      VTooltip: {
        openDelay: 300,
      },
      VAlert: {
        variant: 'tonal',
        density: 'compact',
        rounded: 'md',
      },
      VBadge: {
        rounded: 'md',
      },
      VMenu: {
        offset: 4,
      },
      VSwitch: {
        density: 'compact',
        color: 'primary',
        hideDetails: 'auto',
      },
      VCheckbox: {
        density: 'compact',
        color: 'primary',
        hideDetails: 'auto',
      },
    },
  })

  nuxtApp.vueApp.use(vuetify)
})
