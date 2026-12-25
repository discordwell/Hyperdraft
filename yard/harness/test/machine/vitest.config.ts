// The tests that start processes or open a browser: the bench, a film, the panels and `yard playable`'s stub, on scratch folders
// in the OS temp folder and processes they start and stop themselves. Each file removes what it made.
//   node_modules/.bin/vitest run --config harness/test/machine/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

export default defineConfig({
  test: {
    ...tmpTest,
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
    testTimeout: 60_000,
    hookTimeout: 30_000,
    // The process tests read the whole process table; side by side they would read each other's processes as noise.
    fileParallelism: false,
  },
});
