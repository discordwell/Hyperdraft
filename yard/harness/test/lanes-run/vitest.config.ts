// N6's tests (`yard advance` runs every stage in its lane), on scratch repositories in the OS temp folder:
//   node_modules/.bin/vitest run --config harness/test/lanes-run/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
    // Its own worker-lock folder, never the machine's: own-lock.ts says why.
    setupFiles: [...tmpTest.setupFiles, fileURLToPath(new URL("../own-lock.ts", import.meta.url))],
    globalSetup: tmpTest.globalSetup,
    testTimeout: 300_000,
    hookTimeout: 300_000,
    // One file at a time: the tests read the machine's process table.
    fileParallelism: false,
  },
});
