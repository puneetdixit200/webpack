"use strict";

const findLink = (rel, namePart) =>
	document.head._children.find(
		(el) =>
			el._type === "link" &&
			(rel === "preload"
				? el.rel === "preload" || el.rel === "modulepreload"
				: el.rel === rel) &&
			String(el.href).includes(namePart)
	);

it("emits a <link rel=prefetch> on chunk startup, before new Worker runs", () => {
	// The link is injected by the parent chunk's startup runtime — not by the
	// `new Worker(...)` call site — so it must already exist here.
	expect(findLink("prefetch", "prefetch_worker_js")).toBeDefined();

	// eslint-disable-next-line no-new
	new Worker(
		new URL(/* webpackPrefetch: true */ "./prefetch.worker.js", import.meta.url)
	);
});

it("emits a <link rel=preload> on chunk startup, before new Worker runs", () => {
	expect(findLink("preload", "preload_worker_js")).toBeDefined();

	// eslint-disable-next-line no-new
	new Worker(
		new URL(/* webpackPreload: true */ "./preload.worker.js", import.meta.url)
	);
});

it("ignores resource-hint comments placed outside the inner new URL", () => {
	// eslint-disable-next-line no-new
	new Worker(
		/* webpackPreload: true */
		new URL("./ignored.worker.js", import.meta.url)
	);

	expect(findLink("preload", "ignored_worker_js")).toBeUndefined();
	expect(findLink("prefetch", "ignored_worker_js")).toBeUndefined();
});
