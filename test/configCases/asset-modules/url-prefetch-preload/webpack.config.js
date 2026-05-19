"use strict";

/** @type {import("../../../../").Configuration} */
module.exports = {
	mode: "development",
	target: "web",
	output: {
		assetModuleFilename: "[name][ext]",
		publicPath: "https://example.com/public/",
		crossOriginLoading: "anonymous"
	},
	module: {
		rules: [
			{
				test: /\.(png|css|woff2|webm)$/,
				type: "asset/resource"
			}
		]
	}
};
