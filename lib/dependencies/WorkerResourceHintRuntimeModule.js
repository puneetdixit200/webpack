/*
	MIT License http://www.opensource.org/licenses/mit-license.php
*/

"use strict";

const RuntimeGlobals = require("../RuntimeGlobals");
const RuntimeModule = require("../RuntimeModule");
const Template = require("../Template");

/** @typedef {import("../Chunk")} Chunk */
/** @typedef {import("../Chunk").ChunkId} ChunkId */
/** @typedef {import("../Compilation")} Compilation */

/**
 * @typedef {object} WorkerResourceHintEntry
 * @property {ChunkId} chunkId chunk id
 * @property {"prefetch" | "preload"} rel link rel
 */

/**
 * Emits `<link rel="prefetch|preload">` tags for worker chunks at parent-chunk
 * startup, so the browser can warm its cache before `new Worker(...)` runs.
 * Self-contained — does not touch the dynamic-import prefetch/preload pipeline,
 * so projects without worker hints have no extra runtime emitted.
 */
class WorkerResourceHintRuntimeModule extends RuntimeModule {
	/**
	 * @param {WorkerResourceHintEntry[]} entries chunk id + rel pairs to emit
	 */
	constructor(entries) {
		super("worker resource hints", RuntimeModule.STAGE_TRIGGER);
		this.entries = entries;
	}

	/**
	 * Generates runtime code for this runtime module.
	 * @returns {string | null} runtime code
	 */
	generate() {
		const compilation = /** @type {Compilation} */ (this.compilation);
		const isModule = Boolean(compilation.outputOptions.module);
		const lines = [
			"var link, hints = ",
			`${JSON.stringify(
				this.entries.map((entry) => [entry.chunkId, entry.rel])
			)};`,
			"for (var i = 0; i < hints.length; i++) {",
			Template.indent([
				"link = document.createElement('link');",
				"link.rel = hints[i][1] === 'preload'",
				`	? ${JSON.stringify(isModule ? "modulepreload" : "preload")}`,
				"	: 'prefetch';",
				isModule ? "" : "if (link.rel !== 'modulepreload') link.as = 'script';",
				`link.href = ${RuntimeGlobals.publicPath} + ${RuntimeGlobals.getChunkScriptFilename}(hints[i][0]);`,
				"document.head.appendChild(link);"
			]),
			"}"
		];
		return Template.asString(lines);
	}
}

module.exports = WorkerResourceHintRuntimeModule;
