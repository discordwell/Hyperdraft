// Delve's audio tables' own tests: `pnpm game --game delve` runs them (loops/steps.ts `gameTableSteps`), or from yard/
//   node_modules/.bin/vitest run --config games/delve/audio/vitest.config.ts

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
    testTimeout: 120_000,
  },
});
