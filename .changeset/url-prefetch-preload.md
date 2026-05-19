---
"webpack": minor
---

Support `/* webpackPrefetch */`, `/* webpackPreload */`, `/* webpackFetchPriority */`, `/* webpackAs */`, `/* webpackType */`, and `/* webpackMedia */` magic comments on `new URL(..., import.meta.url)` asset references and on `new Worker(new URL(...))`. Webpack emits a `<link rel="prefetch">` / `<link rel="preload">` for the matching asset/chunk URL via two new runtime helpers (`__webpack_require__.PA` / `.LA`). The `as` attribute is auto-detected from the file extension when `webpackAs` is omitted. Plugin authors can extend the generated `<link>` markup via `ResourceHintRuntimeModule.getCompilationHooks(compilation).linkPrefetch` / `.linkPreload`.
