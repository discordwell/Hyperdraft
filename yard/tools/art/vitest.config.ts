// The art tools' own tests (the root config runs packages/*/test only):
//   pnpm exec vitest run --config tools/art/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts", "built/*.test.ts"],
  },
});
