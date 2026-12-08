// The story checks' tests and the story library's (BUILD.md D2):
//   node_modules/.bin/vitest run --config harness/checks/story/test/vitest.config.ts   (from yard/)
// The likeness test reads the first game's pictures and runs only when YARD_ART_RUNS names its art run.

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL("../../../../", import.meta.url)),
    include: ["harness/checks/story/test/*.test.ts", "packages/lint/src/story/*.test.ts"],
    testTimeout: 120_000,
  },
});
