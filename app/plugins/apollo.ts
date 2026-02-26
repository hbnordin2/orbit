import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  type NormalizedCacheObject,
} from '@apollo/client/core'
import { provideApolloClient } from '@vue/apollo-composable'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const graphqlUrl = config.public.graphqlApiUrl as string

  // ---------------------------------------------------------------------------
  // HTTP link
  // ---------------------------------------------------------------------------
  const httpLink = new HttpLink({
    uri: graphqlUrl,
    // Attach auth token when available (client-only)
    fetch: (uri: RequestInfo | URL, options?: RequestInit) => {
      const token =
        import.meta.client
          ? localStorage.getItem('auth0_access_token')
          : null

      const headers = new Headers(options?.headers)
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
      headers.set('Content-Type', 'application/json')

      return fetch(uri, { ...options, headers })
    },
  })

  // ---------------------------------------------------------------------------
  // Cache with type policies
  // ---------------------------------------------------------------------------
  const cache = new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          companies: {
            keyArgs: ['filter', 'search'],
            merge(existing, incoming, { args }) {
              if (!args?.page || args.page === 1) {
                return incoming
              }
              return {
                ...incoming,
                data: [...(existing?.data || []), ...incoming.data],
              }
            },
          },
          feedbackItems: {
            keyArgs: ['status', 'companyId'],
            merge(_existing, incoming) {
              return incoming
            },
          },
          conversations: {
            keyArgs: ['companyId', 'search'],
            merge(_existing, incoming) {
              return incoming
            },
          },
        },
      },
      Company: {
        keyFields: ['id'],
      },
      Contact: {
        keyFields: ['id'],
      },
      Conversation: {
        keyFields: ['id'],
      },
      FeedbackItem: {
        keyFields: ['id'],
      },
      FeatureRequest: {
        keyFields: ['id'],
      },
      Note: {
        keyFields: ['id'],
      },
      MediaFile: {
        keyFields: ['id'],
      },
    },
  })

  // ---------------------------------------------------------------------------
  // Apollo Client instance
  // ---------------------------------------------------------------------------
  const apolloClient = new ApolloClient<NormalizedCacheObject>({
    link: httpLink,
    cache,
    ssrMode: import.meta.server,
    defaultOptions: {
      watchQuery: {
        fetchPolicy: 'cache-and-network',
        nextFetchPolicy: 'cache-first',
      },
      query: {
        fetchPolicy: 'cache-first',
        errorPolicy: 'all',
      },
      mutate: {
        errorPolicy: 'all',
      },
    },
    connectToDevTools: import.meta.dev && import.meta.client,
  })

  // ---------------------------------------------------------------------------
  // Provide to Vue composables
  // ---------------------------------------------------------------------------
  provideApolloClient(apolloClient)

  return {
    provide: {
      apolloClient,
    },
  }
})
