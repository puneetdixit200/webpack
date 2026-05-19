"use strict";

it("should emit prefetch <link> for new Worker(new URL(...)) when webpackPrefetch is set", () => {
	// eslint-disable-next-line no-new
	new Worker(
		/* webpackPrefetch: true */
		new URL("./prefetch.worker.js", import.meta.url)
	);

	const link = document.head._children.find(
		(el) =>
			el._type === "link" &&
			el.rel === "prefetch" &&
			/prefetch_worker_js\.js$/.test(String(el.href))
	);
	expect(link).toBeDefined();
	expect(link.as).toBe("script");
});

it("should emit preload <link> for new Worker(new URL(...)) when webpackPreload is set", () => {
	// eslint-disable-next-line no-new
	new Worker(
		/* webpackPreload: true */
		new URL("./preload.worker.js", import.meta.url)
	);

	const link = document.head._children.find(
		(el) =>
			el._type === "link" &&
			el.rel === "preload" &&
			/preload_worker_js\.js$/.test(String(el.href))
	);
	expect(link).toBeDefined();
	expect(link.as).toBe("script");
});
