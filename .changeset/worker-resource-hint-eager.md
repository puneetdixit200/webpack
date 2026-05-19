---
"webpack": minor
---

Fire `webpackPrefetch` / `webpackPreload` resource hints on `new Worker(new URL(..., import.meta.url))` eagerly at parent-chunk startup instead of at the construction site. The previous inline wrapper around the worker URL injected the `<link>` tag in the same task as the `Worker` fetch, so it never had time to pay off; the link is now registered through the standard chunk prefetch/preload pipeline (mirroring dynamic `import()`), and comments are read only from inside the inner `new URL(...)` so unrelated comments elsewhere in the `new Worker(...)` call are ignored.
