// N5's tests: intake, the stop page, `yard go`, `yard direction` and the restart job. No model call and no real
// session runs; the restart job is never installed on this machine.
//   node_modules/.bin/vitest run --config harness/intake/test/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL("../..", import.meta.url)),
    include: ["intake/test/*.test.ts", "stop/test/*.test.ts"],
    testTimeout: 60_000,
  },
});
