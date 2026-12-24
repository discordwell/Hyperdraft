// Pelagic's sound's own tests: `pnpm game --game pelagic` runs them (loops/steps.ts `gameTableSteps`), or from yard/
//   node_modules/.bin/vitest run --config games/pelagic/audio/vitest.config.ts

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

export default defineConfig({
  test: {
    ...tmpTest,
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
    testTimeout: 120_000,
  },
});
