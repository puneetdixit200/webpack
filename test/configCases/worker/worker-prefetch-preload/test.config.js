"use strict";

module.exports = {
	findBundle(i) {
		switch (i) {
			case 0:
				return ["main.script.js"];
			case 1:
				return ["main.module.mjs"];
			case 2:
				return ["runtime.split.js", "main.split.js"];
		}
	}
};
