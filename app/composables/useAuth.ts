export function useAuth() {
  const fallback = {
    isAuthenticated: ref(false),
    isLoading: ref(false),
    user: ref(null),
    ready: null as Promise<void> | null,
    loginWithRedirect: async (_opts?: any) => {},
    logout: async (_opts?: any) => {},
  }

  if (!import.meta.client) return fallback

  try {
    const nuxtApp = useNuxtApp()
    const auth0 = (nuxtApp as any).$auth0
    if (!auth0) return fallback
    return auth0
  } catch {
    return fallback
  }
}
