// The standing screen checks' tests and the readers' (BUILD.md S2):
//   node_modules/.bin/vitest run --config harness/checks/screen/test/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL("../../../", import.meta.url)),
    include: ["checks/screen/test/*.test.ts", "readers/test/*.test.ts"],
    testTimeout: 60_000,
  },
});
