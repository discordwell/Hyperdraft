// The first game's art tables' tests (the root config runs packages/*/test and games/*/test only):
//   pnpm exec vitest run --config games/four-dollars/art/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts"],
  },
});
