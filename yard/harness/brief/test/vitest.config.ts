// N3's tests: the shapes, the briefs, the late notes, and a stage run through `advance` and the revive skill with stub
// agents. No agent and no model call runs.
//   node_modules/.bin/vitest run --config harness/brief/test/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
    // Its own worker-lock folder, never the machine's: own-lock.ts says why.
    setupFiles: [...tmpTest.setupFiles, fileURLToPath(new URL("../../test/own-lock.ts", import.meta.url))],
    globalSetup: tmpTest.globalSetup,
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
