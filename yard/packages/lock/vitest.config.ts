// The worker lock's tests on their own. In the loops, the root config's gameplay tiers run them: `pnpm game` runs
// `test/*.test.ts` and `pnpm game:soak` runs `test/*.soak.test.ts`.
//   node_modules/.bin/vitest run --config packages/lock/vitest.config.ts            (from yard/; the fast tests)
//   YARD_LOCK_SOAK=1 node_modules/.bin/vitest run --config packages/lock/vitest.config.ts   (the soak test too)

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../tmp/src/vitest.ts";

export default defineConfig({
  test: {
    ...tmpTest,
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["test/*.test.ts"],
    exclude: process.env["YARD_LOCK_SOAK"] === "1" ? ["**/node_modules/**"] : ["**/*.soak.test.ts", "**/node_modules/**"],
    testTimeout: 120_000,
  },
});
