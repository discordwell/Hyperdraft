import { join } from "node:path";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules");

export default defineConfig({
  root: import.meta.dirname,
  resolve: { alias: [{ find: /^(react|react-dom|three)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: {
    ...tmpTest,
    include: ["test/**/*.test.tsx"],
    exclude: ["**/node_modules/**"],
    testTimeout: 300_000,
  },
});
