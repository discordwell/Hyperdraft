// The play server's own tests (the root config runs packages/*/test only); `pnpm game` runs them:
//   pnpm exec vitest run --config tools/play-server/vitest.config.ts   (from yard/)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["test/*.test.ts"],
  },
});
