// The runner's dry run (BUILD.md N1), apart from H1's config, whose include reads only harness/test/*.test.ts:
//   node_modules/.bin/vitest run --config harness/test/dryrun/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
    testTimeout: 300_000,
  },
});
