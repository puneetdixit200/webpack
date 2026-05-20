---
"webpack": minor
---

Fire `webpackPrefetch` / `webpackPreload` resource hints on `new URL(..., import.meta.url)` eagerly at chunk startup instead of at the `new URL(...)` call site. The previous inline wrapper around the URL injected the `<link rel="prefetch|preload">` in the same task as the eventual consumer (`<img>`, `Worker`, `fetch`, etc.), so the hint had no time to warm the cache before the actual fetch began. The link is now emitted by a small chunk-runtime module that runs before any user module in the chunk evaluates — for both initial and async chunks — so the resource is already in flight by the time user code references it.

Note: `<link>` tags emitted by this startup-time path do not receive `__webpack_nonce__` set inside user code (the nonce is set by the entry module, which runs later). Other prefetch / preload paths (chunk prefetch from dynamic `import()`) continue to honor `__webpack_nonce__` as before.
