# Orbit — Customer Intelligence Platform

Track who you're talking to, where they are, what they're saying, and what they want. Powered by AI.

## Overview

Orbit is a customer intelligence platform for teams that talk to customers. It combines CRM-style customer tracking with research repository features — meeting transcripts, feedback boards, feature request tracking, and AI-powered insights.

## Stack

- **Framework:** Nuxt 3 (SSR)
- **UI:** Vuetify 3 + SCSS
- **State:** Pinia
- **Data:** Apollo Client (GraphQL) + REST
- **Auth:** Auth0 (`@auth0/auth0-nuxt`)
- **Forms:** VeeValidate + Zod
- **Editor:** Tiptap 3 (rich text with @mentions, images)
- **Globe:** COBE (WebGL)
- **Charts:** vue-echarts (Apache ECharts)
- **Drag & Drop:** vue-draggable-plus
- **Video:** Plyr
- **Search:** Fuse.js
- **i18n:** vue-i18n (en/es/fr/de)
- **Realtime:** SSE + WebSocket
- **Backend:** Hono + Cloudflare Workers + D1

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm (`npm install -g pnpm`)
- Wrangler CLI (`pnpm add -g wrangler`)

### Setup

```bash
# Install frontend dependencies
pnpm install

# Install backend dependencies
cd worker && npm install && cd ..

# Copy environment variables
cp .env.example .env

# Seed the database
cd worker && pnpm seed && cd ..

# Start the backend (port 4020)
cd worker && pnpm dev && cd ..

# Start the frontend (port 3001)
pnpm dev
```

### Environment Variables

```
NUXT_PUBLIC_AUTH0_DOMAIN=your-tenant.auth0.com
NUXT_PUBLIC_AUTH0_CLIENT_ID=your-client-id
NUXT_PUBLIC_REST_API_URL=http://localhost:4020
NUXT_PUBLIC_GRAPHQL_API_URL=http://localhost:4020/graphql
NUXT_PUBLIC_WS_API_URL=ws://localhost:4020/ws
NUXT_PUBLIC_SSE_URL=http://localhost:4020/sse
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Marketing landing with spinning globe |
| `/login` | Auth0 login |
| `/dashboard` | Command center with globe, KPIs, live feed |
| `/dashboard/customers` | Customer directory (grid/list) |
| `/dashboard/customers/[id]` | Customer deep dive with tabs |
| `/dashboard/conversations` | Conversation list with transcripts |
| `/dashboard/conversations/[id]` | Conversation detail with video + quotes |
| `/dashboard/feedback` | Kanban board (drag & drop) |
| `/dashboard/features` | Feature radar with scatter plot |
| `/dashboard/notes` | Rich text notes (Tiptap editor) |
| `/dashboard/media` | Media library with upload |
| `/dashboard/insights` | AI-powered search |
| `/dashboard/reports` | Charts and analytics |
| `/dashboard/settings` | Settings (6 tabs) |

## Integrations

- **Attio** — CRM sync for company data and contacts
- **Granola** — Meeting transcript import
- **Slack** — Notification delivery

## Backend

The backend runs on Cloudflare Workers with:

- **Hono** for REST API routing
- **GraphQL Yoga** for the GraphQL endpoint
- **Durable Objects** for WebSocket connections
- **D1** (SQLite) for the database
- **SSE** for live activity streaming

## Docker

```bash
docker build -t orbit .
docker run -p 3001:3001 orbit
```

## License

Proprietary — Enhance Labs internal testing
