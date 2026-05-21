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

Honored by `new URL(..., import.meta.url)` in JavaScript, `url(...)` in CSS (`experiments.css`), and `<img src>` / other asset URLs in HTML (`experiments.html`). Lives on `output` rather than on the JS parser so the same defaults reach every URL emitter; new emitters can plug in via `ResourceHintPlugin.getCompilationResolver(compilation)`. A per-call magic comment still wins over the project-wide default.
