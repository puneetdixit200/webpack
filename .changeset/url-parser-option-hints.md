---
"webpack": minor
---

Add `module.parser.javascript.urlPrefetch`, `urlPreload`, and `urlFetchPriority` parser options. They set a global default for `webpackPrefetch` / `webpackPreload` / `webpackFetchPriority` on every `new URL(..., import.meta.url)`, mirroring the existing `dynamicImportPrefetch` / `dynamicImportPreload` / `dynamicImportFetchPriority` options for dynamic `import()`. A magic comment on a specific URL still wins over the parser-level default.
