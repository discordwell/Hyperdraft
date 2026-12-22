// The harness's own tests (the root config runs packages/*/test only), and the scaffold pack's own test, which `yard new`
// copies into each game and which is run here so a scaffold that stops playing fails before the next game starts:
//   node_modules/.bin/vitest run --config harness/test/vitest.config.ts   (from yard/)

import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../packages/tmp/src/vitest.ts";

/** A made game's pages load React from the shell's package, as its tsconfig says: pnpm puts none in yard/node_modules. */
const SHELL = join(import.meta.dirname, "../../packages/shell/node_modules");

export default defineConfig({
  resolve: { alias: [{ find: /^(react|react-dom)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: {
    ...tmpTest,
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["*.test.ts", "../scaffold/test/*.test.ts"],
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
