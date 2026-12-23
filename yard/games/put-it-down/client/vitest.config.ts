// The tests of what is drawn, in test/: they need React, which the shell's package has. From yard/:
//   node_modules/.bin/vitest run --config games/put-it-down/client/vitest.config.ts
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules");

export default defineConfig({
  root: import.meta.dirname,
  resolve: { alias: [{ find: /^(react|react-dom|three)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: {
    ...tmpTest,
    include: ["test/**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**"],
    testTimeout: 300_000,
  },
});
