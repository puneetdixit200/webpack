"use strict";

/** @type {import("../../../../").Configuration} */
module.exports = {
	mode: "development",
	target: "web",
	output: {
		assetModuleFilename: "[name][ext]",
		publicPath: "https://example.com/public/"
	},
	module: {
		parser: {
			javascript: {
				// Defaults that apply to every `new URL(..., import.meta.url)`
				// without a `webpackPrefetch` / `webpackPreload` comment.
				urlPrefetch: true,
				urlFetchPriority: "low"
			}
		},
		rules: [
			{
				test: /\.(png|woff2)$/,
				type: "asset/resource"
			}
		]
	}
};
