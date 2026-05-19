"use strict";

/** @type {import("../../../../").Configuration} */
module.exports = {
	mode: "development",
	target: "web",
	output: {
		filename: "[name].js",
		chunkFilename: "[name].js"
	},
	performance: {
		hints: false
	}
};
