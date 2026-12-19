import { defineConfig } from "tsdown";

export default defineConfig((options) => {
	const dev = !!options.watch;
	return {
		entry: ["src/**/*.(ts|js)", "!src/**/*.test.(ts|js)"],
		format: ["esm"],
		target: "node18",
		dts: true,
		sourcemap: true,
		clean: true,
		fixedExtension: false,
		minify: !dev,
		tsconfig: "tsconfig.json",
	};
});
