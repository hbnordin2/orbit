export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()

  const domain = config.public.auth0Domain as string
  const clientId = config.public.auth0ClientId as string
  const appUrl = (config.public.appUrl as string) || 'http://localhost:3000'

  const isAuthenticated = ref(false)
  const isLoading = ref(true)
  const user = ref<Record<string, unknown> | null>(null)

  const SESSION_KEY = 'orbit_auth_session'

  function parseJwt(token: string): Record<string, unknown> | null {
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      return JSON.parse(atob(base64))
    } catch {
      return null
    }
  }

  function saveSession(idToken: string, claims: Record<string, unknown>) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ idToken, claims, ts: Date.now() }))
  }

  function loadSession(): { idToken: string; claims: Record<string, unknown> } | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY)
      if (!raw) return null
      const session = JSON.parse(raw)
      // Check if token is expired
      const exp = session.claims?.exp as number
      if (exp && exp * 1000 < Date.now()) {
        localStorage.removeItem(SESSION_KEY)
        return null
      }
      return session
    } catch {
      return null
    }
  }

  function claimsToUser(claims: Record<string, unknown>): Record<string, unknown> {
    return {
      sub: claims.sub,
      name: claims.name || claims.nickname || '',
      email: claims.email || '',
      email_verified: claims.email_verified || false,
      picture: claims.picture || '',
      nickname: claims.nickname || '',
      updated_at: claims.updated_at || '',
    }
  }

  // Dev auth bypass
  const devAuth = config.public.devAuth
  if (devAuth === true || devAuth === 'true' || devAuth === '1') {
    isAuthenticated.value = true
    isLoading.value = false
    user.value = { sub: 'dev|123', name: 'Dev User', email: 'dev@orbit.local', picture: '' }
    return {
      provide: {
        auth0: {
          isAuthenticated, isLoading, user, ready: Promise.resolve(),
          loginWithRedirect: async () => { navigateTo('/dashboard') },
          logout: async () => { isAuthenticated.value = false; user.value = null; navigateTo('/login') },
        },
      },
    }
  }

  if (!domain || !clientId) {
    console.warn('[Auth0] Missing domain or clientId — skipping')
    isLoading.value = false
    return { provide: { auth0: createAuthApi() } }
  }

  // Check for id_token in URL fragment (implicit flow callback)
  const hash = window.location.hash
  if (hash.includes('id_token=')) {
    const params = new URLSearchParams(hash.substring(1))
    const idToken = params.get('id_token')
    if (idToken) {
      const claims = parseJwt(idToken)
      if (claims) {
        saveSession(idToken, claims)
        user.value = claimsToUser(claims)
        isAuthenticated.value = true
      }
    }
    // Clean URL fragment after router settles
    setTimeout(() => {
      window.history.replaceState({}, document.title, window.location.pathname)
    }, 100)
  }

  // If not authenticated from callback, check for existing session
  if (!isAuthenticated.value) {
    const session = loadSession()
    if (session) {
      user.value = claimsToUser(session.claims)
      isAuthenticated.value = true
    }
  }

  isLoading.value = false

  function createAuthApi() {
    return {
      isAuthenticated,
      isLoading,
      user,
      ready: Promise.resolve(),
      async loginWithRedirect(_opts?: Record<string, unknown>) {
        const nonce = crypto.randomUUID().replace(/-/g, '')
        const state = crypto.randomUUID().replace(/-/g, '')
        const redirectUri = `${appUrl}/dashboard`
        const url = `https://${domain}/authorize?` + new URLSearchParams({
          response_type: 'id_token',
          client_id: clientId,
          redirect_uri: redirectUri,
          scope: 'openid profile email',
          nonce,
          state,
        }).toString()
        window.location.href = url
      },
      async logout(_opts?: Record<string, unknown>) {
        localStorage.removeItem(SESSION_KEY)
        isAuthenticated.value = false
        user.value = null
        const returnTo = `${appUrl}/login`
        window.location.href = `https://${domain}/v2/logout?client_id=${clientId}&returnTo=${encodeURIComponent(returnTo)}`
      },
    }
  }

  return { provide: { auth0: createAuthApi() } }
})
