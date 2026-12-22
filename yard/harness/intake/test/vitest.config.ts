// N5's tests: intake, the stop page, `yard go`, `yard direction` and the restart job. No model call and no real
// session runs; the restart job is never installed on this machine.
//   node_modules/.bin/vitest run --config harness/intake/test/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL("../..", import.meta.url)),
    include: ["intake/test/*.test.ts", "stop/test/*.test.ts"],
    // Its own worker-lock folder, never the machine's: own-lock.ts says why.
    setupFiles: [...tmpTest.setupFiles, fileURLToPath(new URL("../../test/own-lock.ts", import.meta.url))],
    globalSetup: tmpTest.globalSetup,
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
