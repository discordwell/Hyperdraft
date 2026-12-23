// The art check's tests (the root config runs packages/*/test only):
//   node_modules/.bin/vitest run --config tools/art/check/vitest.config.ts   (from yard/)
// The tests on the first game's pictures run only when YARD_ART_RUNS names its art run (art-runs/yard-noir); the rest
// take a second or two and need python3 with numpy, scipy and Pillow, as the art tools do.

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

export default defineConfig({
  test: {
    ...tmpTest,
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
    testTimeout: 300_000,
  },
});
