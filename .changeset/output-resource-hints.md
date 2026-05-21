---
"webpack": minor
---

Add `output.resourceHints` — a project-wide default for `webpackPrefetch` / `webpackPreload` / `webpackFetchPriority` on URL-referenced assets. Lives on `output` (not on the JS parser) so the same defaults can be honored by future URL emitters in CSS / HTML, not just JavaScript. A magic comment on a specific `new URL(...)` still wins over the project-wide default. Exposed by `ResourceHintPlugin.getCompilationDefaults(compilation)` for parser plugins to read.
