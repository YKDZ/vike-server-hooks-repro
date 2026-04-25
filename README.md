# Reproduction: `+server.ts` `prod.onCreate` / `prod.onReady` hooks never called

Minimal reproduction for **[vikejs/vike#3232](https://github.com/vikejs/vike/issues/3232)**.

## Setup

```sh
npm install
npm run build
npm run preview
```

> Node.js 20+ required.

## Expected output

When running `node dist/server/index.mjs`, you should see all three lines **before** "Listening on:":

```
[+server.ts] module-level code executed
[onCreate] called! node?.server: true
Listening on: http://localhost:4000
[onReady] called! url: http://localhost:4000
```

## Actual output

```
Listening on: http://localhost:3000
```

- `[+server.ts]`, `[onCreate]`, and `[onReady]` are **never printed** (or printed lazily on first request).
- Port `4000` is ignored; server listens on the default port `3000`.

## Root cause

`@universal-deploy/node` generates `dist/server/index.mjs` where the catch-all object only has `fetch`:

```js
// virtual:ud:catch-all
var __map = { "m0": () => import("./chunks/chunk-xxx.js") };

var virtual_ud_catch_all_default = {
  async fetch(request, ...args) {
    // +server.ts is lazy-loaded only on the FIRST request
    return assertFetchable(await __map["m0"]()).fetch(request, ...args);
  }
};

async function startServer() {
  const server = serve({ ...virtual_ud_catch_all_default, manual: true });

  virtual_ud_catch_all_default.onCreate?.(server);  // ← always undefined, never called
  server.serve();
  await server.ready();
  virtual_ud_catch_all_default.onReady?.(server);  // ← always undefined, never called
}
```

The actual `+server.ts` default export (with `prod.onCreate`, `prod.onReady`, `prod.port`, etc.) lives inside the lazy entry chunk loaded only on the first HTTP request. The `virtual_ud_catch_all_default` used at startup only ever contains `{ fetch }`, so:

1. `prod.onCreate` / `prod.onReady` are **never called**.
2. Module-level `await` in `+server.ts` (e.g. DB migrations) runs **on first request**, not at startup.
3. `prod.port` / `prod.hostname` are **not forwarded** to `srvx`'s `serve()`.

## Versions

| Package | Version |
|---|---|
| vike | 0.4.258 |
| @universal-deploy/node | 0.1.6 |
| @vikejs/hono | 0.2.0 |
| hono | 4.12.15 |
| vike-vue | 0.9.11 |
| vite | 8.0.10 |
| Node.js | 24 |
