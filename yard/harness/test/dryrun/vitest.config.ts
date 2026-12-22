// The runner's dry run (BUILD.md N1), apart from H1's config, whose include reads only harness/test/*.test.ts:
//   node_modules/.bin/vitest run --config harness/test/dryrun/vitest.config.ts   (from yard/)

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
  },
});
