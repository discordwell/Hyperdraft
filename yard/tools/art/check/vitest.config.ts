// The art check's tests (the root config runs packages/*/test only):
//   node_modules/.bin/vitest run --config tools/art/check/vitest.config.ts   (from yard/)
// They need python3 with numpy, scipy and Pillow (YARD_PYTHON names it), as the art tools do.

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
