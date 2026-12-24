// Beast's audio tables' own tests: `pnpm game --game beast` runs them (loops/steps.ts `gameTableSteps`), or from yard/
//   node_modules/.bin/vitest run --config games/beast/audio/vitest.config.ts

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
