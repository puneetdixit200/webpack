/*
	MIT License http://www.opensource.org/licenses/mit-license.php
	Author Tobias Koppers @sokra
*/

"use strict";

const RuntimeGlobals = require("../RuntimeGlobals");
const ChunkPrefetchFunctionRuntimeModule = require("./ChunkPrefetchFunctionRuntimeModule");
const ChunkPrefetchStartupRuntimeModule = require("./ChunkPrefetchStartupRuntimeModule");
const ChunkPrefetchTriggerRuntimeModule = require("./ChunkPrefetchTriggerRuntimeModule");
const ChunkPreloadStartupRuntimeModule = require("./ChunkPreloadStartupRuntimeModule");
const ChunkPreloadTriggerRuntimeModule = require("./ChunkPreloadTriggerRuntimeModule");

/** @typedef {import("../Chunk").ChunkId} ChunkId */
/** @typedef {import("../Compiler")} Compiler */

const PLUGIN_NAME = "ChunkPrefetchPreloadPlugin";

/**
 * Adds runtime support for chunk prefetch and preload relationships discovered
 * in the chunk graph.
 */
class ChunkPrefetchPreloadPlugin {
	/**
	 * Registers compilation hooks that emit the runtime modules responsible for
	 * scheduling chunk prefetch and preload requests.
	 * @param {Compiler} compiler the compiler
	 * @returns {void}
	 */
	apply(compiler) {
		compiler.hooks.compilation.tap(PLUGIN_NAME, (compilation) => {
			compilation.hooks.additionalChunkRuntimeRequirements.tap(
				PLUGIN_NAME,
				(chunk, set, { chunkGraph }) => {
					if (chunkGraph.getNumberOfEntryModules(chunk) === 0) return;
					const startupPrefetchChildren = chunk.getChildrenOfTypeInOrder(
						chunkGraph,
						"prefetchOrder"
					);
					const startupPrefetchAsyncEntrypoints =
						chunk.getChildAsyncEntrypointsOfTypeInOrder(
							chunkGraph,
							"prefetchOrder"
						);
					const startupPrefetchChunks = startupPrefetchAsyncEntrypoints
						? startupPrefetchChildren
							? [...startupPrefetchChildren, ...startupPrefetchAsyncEntrypoints]
							: startupPrefetchAsyncEntrypoints
						: startupPrefetchChildren;
					if (startupPrefetchChunks) {
						set.add(RuntimeGlobals.prefetchChunk);
						set.add(RuntimeGlobals.onChunksLoaded);
						set.add(RuntimeGlobals.exports);
						compilation.addRuntimeModule(
							chunk,
							new ChunkPrefetchStartupRuntimeModule(startupPrefetchChunks)
						);
					}
					// Preload at startup is opt-in only for async-entrypoint
					// children (workers). Regular dynamic-import `webpackPreload`
					// keeps its historical semantics: it fires via the ensure-time
					// `ChunkPreloadTriggerRuntimeModule` when the parent chunk is
					// loaded, never at startup of an initial chunk.
					const startupPreloadChunks =
						chunk.getChildAsyncEntrypointsOfTypeInOrder(
							chunkGraph,
							"preloadOrder"
						);
					if (startupPreloadChunks) {
						set.add(RuntimeGlobals.preloadChunk);
						set.add(RuntimeGlobals.onChunksLoaded);
						set.add(RuntimeGlobals.exports);
						compilation.addRuntimeModule(
							chunk,
							new ChunkPreloadStartupRuntimeModule(startupPreloadChunks)
						);
					}
				}
			);
			compilation.hooks.additionalTreeRuntimeRequirements.tap(
				PLUGIN_NAME,
				(chunk, set, { chunkGraph }) => {
					const chunkMap = chunk.getChildIdsByOrdersMap(chunkGraph);
					// Workers (async entrypoints) participate in the ensure-time
					// trigger too, but the regular `getChildIdsByOrdersMap` walk
					// stops at `childrenIterable`. Augment the map only when the
					// compilation actually has async entrypoints, so projects
					// that don't use workers see zero extra work here.
					if (compilation.asyncEntrypoints.length > 0) {
						for (const asyncChunk of chunk.getAllAsyncChunks()) {
							const workerData =
								asyncChunk.getChildAsyncEntrypointIdsByOrders(chunkGraph);
							for (const orderName of Object.keys(workerData)) {
								let perOrder = chunkMap[orderName];
								if (perOrder === undefined) {
									chunkMap[orderName] = perOrder = Object.create(null);
								}
								const ids = workerData[orderName];
								const existing =
									perOrder[/** @type {ChunkId} */ (asyncChunk.id)];
								perOrder[/** @type {ChunkId} */ (asyncChunk.id)] = existing
									? [...new Set([...existing, ...ids])]
									: ids;
							}
						}
					}

					if (chunkMap.prefetch) {
						set.add(RuntimeGlobals.prefetchChunk);
						compilation.addRuntimeModule(
							chunk,
							new ChunkPrefetchTriggerRuntimeModule(chunkMap.prefetch)
						);
					}
					if (chunkMap.preload) {
						set.add(RuntimeGlobals.preloadChunk);
						compilation.addRuntimeModule(
							chunk,
							new ChunkPreloadTriggerRuntimeModule(chunkMap.preload)
						);
					}
				}
			);
			compilation.hooks.runtimeRequirementInTree
				.for(RuntimeGlobals.prefetchChunk)
				.tap(PLUGIN_NAME, (chunk, set) => {
					compilation.addRuntimeModule(
						chunk,
						new ChunkPrefetchFunctionRuntimeModule(
							"prefetch",
							RuntimeGlobals.prefetchChunk,
							RuntimeGlobals.prefetchChunkHandlers
						)
					);
					set.add(RuntimeGlobals.prefetchChunkHandlers);
				});
			compilation.hooks.runtimeRequirementInTree
				.for(RuntimeGlobals.preloadChunk)
				.tap(PLUGIN_NAME, (chunk, set) => {
					compilation.addRuntimeModule(
						chunk,
						new ChunkPrefetchFunctionRuntimeModule(
							"preload",
							RuntimeGlobals.preloadChunk,
							RuntimeGlobals.preloadChunkHandlers
						)
					);
					set.add(RuntimeGlobals.preloadChunkHandlers);
				});
		});
	}
}

module.exports = ChunkPrefetchPreloadPlugin;
