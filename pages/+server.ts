import { Hono } from 'hono'
import vikeMiddleware from '@vikejs/hono'
import type { Server } from 'vike/types'

const app = new Hono()
vikeMiddleware(app)

// Expected: prints at server startup, before "Listening on:"
// Actual:   prints only on the first HTTP request (deferred lazy load)
console.log('[+server.ts] module-level code executed')

export default {
  prod: {
    // Expected: server listens on port 4000
    // Actual:   server listens on port 3000 — this value is never forwarded
    port: 4000,

    // Expected: called during startServer(), before server.serve()
    // Actual:   NEVER CALLED — virtual_ud_catch_all_default.onCreate is undefined
    onCreate(server: Parameters<NonNullable<import('vike/types').ServerOptions['onCreate']>>[0]) {
      console.log('[onCreate] called! node?.server:', !!server.node?.server)
    },

    // Expected: called after server.ready()
    // Actual:   NEVER CALLED
    onReady(server: Parameters<NonNullable<import('vike/types').ServerOptions['onReady']>>[0]) {
      console.log('[onReady] called! url:', server.url)
    },
  },
  fetch: app.fetch,
} satisfies Server
