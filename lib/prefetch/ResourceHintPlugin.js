/*
	MIT License http://www.opensource.org/licenses/mit-license.php
*/

"use strict";

const RuntimeGlobals = require("../RuntimeGlobals");
const ResourceHintRuntimeModule = require("./ResourceHintRuntimeModule");
const StartupAssetHintRuntimeModule = require("./StartupAssetHintRuntimeModule");

/** @typedef {import("../Compilation")} Compilation */
/** @typedef {import("../Compiler")} Compiler */

/**
 * @typedef {object} ResourceHintDefaults
 * @property {boolean=} prefetch project-wide default for `webpackPrefetch`
 * @property {boolean=} preload project-wide default for `webpackPreload`
 * @property {("low" | "high" | "auto" | false)=} fetchPriority project-wide default for `webpackFetchPriority`
 */

const PLUGIN_NAME = "ResourceHintPlugin";

/** @type {WeakMap<Compilation, ResourceHintDefaults>} */
const compilationDefaults = new WeakMap();

/**
 * Adds runtime support for `__webpack_require__.PA` / `__webpack_require__.LA`,
 * the helpers that inject `<link rel="prefetch">` / `<link rel="preload">`
 * tags for asset modules referenced via `new URL(..., import.meta.url)` (and,
 * in the future, equivalent URL references in other module types like CSS or
 * HTML — which is why the project-wide defaults live here rather than on the
 * JS parser).
 */
class ResourceHintPlugin {
	/**
	 * @param {ResourceHintDefaults=} options project-wide hint defaults
	 */
	constructor(options) {
		/** @type {ResourceHintDefaults} */
		this._defaults = options || {};
	}

	/**
	 * Returns the project-wide resource-hint defaults the plugin was
	 * constructed with. Returns an empty object when the plugin hasn't been
	 * applied to the compilation. Use this from URL-emitting parser plugins
	 * (`URLParserPlugin` for JS today, future CSS / HTML parsers) so all
	 * URL kinds share the same per-project defaults.
	 * @param {Compilation} compilation compilation
	 * @returns {ResourceHintDefaults} defaults (empty when none set)
	 */
	static getCompilationDefaults(compilation) {
		return compilationDefaults.get(compilation) || {};
	}

	/**
	 * @param {Compiler} compiler the compiler
	 * @returns {void}
	 */
	apply(compiler) {
		compiler.hooks.compilation.tap(PLUGIN_NAME, (compilation) => {
			compilationDefaults.set(compilation, this._defaults);
			for (const [rel, runtimeGlobal] of /** @type {const} */ ([
				["prefetch", RuntimeGlobals.prefetchAsset],
				["preload", RuntimeGlobals.preloadAsset]
			])) {
				compilation.hooks.runtimeRequirementInTree
					.for(runtimeGlobal)
					.tap(PLUGIN_NAME, (chunk) => {
						compilation.addRuntimeModule(
							chunk,
							new ResourceHintRuntimeModule(rel)
						);
					});
			}
			compilation.hooks.runtimeRequirementInTree
				.for(RuntimeGlobals.startupAssetHints)
				.tap(PLUGIN_NAME, (chunk) => {
					compilation.addRuntimeModule(
						chunk,
						new StartupAssetHintRuntimeModule()
					);
				});
		});
	}
}

module.exports = ResourceHintPlugin;
