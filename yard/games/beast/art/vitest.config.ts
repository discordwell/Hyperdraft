// Beast's art tables' tests (the root config runs packages/*/test and games/*/test only):
//   node_modules/.bin/vitest run --config games/beast/art/vitest.config.ts   (from yard/; pnpm game --game beast runs it)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

export default defineConfig({
  test: {
    ...tmpTest,
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
  },
});
