---
"webpack": minor
---

Add `output.resourceHints` — project-wide defaults for `webpackPrefetch` / `webpackPreload` / `webpackFetchPriority` on URL-referenced assets. Accepts a single rule or an array of rules, each with optional `test` / `include` / `exclude` (standard webpack condition matchers) so the defaults can target specific asset paths:

```js
output: {
	resourceHints: [
		{ test: /\.(png|jpg|webp)$/, prefetch: true, fetchPriority: "low" },
		{ test: /\.woff2$/, preload: true, fetchPriority: "high" }
	];
}
```

Honored by both `new URL(..., import.meta.url)` in JavaScript and `url(...)` in CSS (`experiments.css`). Lives on `output` rather than on the JS parser so the same defaults reach every URL emitter; future emitters (HTML, etc.) can read the same config via `ResourceHintPlugin.getCompilationResolver(compilation)`. A per-call magic comment still wins over the project-wide default.
