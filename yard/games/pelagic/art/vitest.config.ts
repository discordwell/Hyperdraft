// Pelagic's look's own tests: the skin's models and places, and the style packet held to them. `pnpm game --game
// pelagic` runs them (loops/steps.ts `gameTableSteps`), or from yard/
//   node_modules/.bin/vitest run --config games/pelagic/art/vitest.config.ts
// The skin imports three, which only the shell installs.

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  cacheDir: process.env["VITEST_CACHE_DIR"] ?? "node_modules/.vite",
  resolve: { alias: { three: fileURLToPath(new URL("../../../packages/shell/node_modules/three", import.meta.url)) } },
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
  },
});
