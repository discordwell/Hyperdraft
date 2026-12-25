// The tests that need the client's own parts. From yard/: node_modules/.bin/vitest run --config games/santa/client/vitest.config.ts
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules");

export default defineConfig({
  root: import.meta.dirname,
  resolve: { alias: [{ find: /^(react|react-dom)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: { ...tmpTest, include: ["test/**/*.test.ts"], testTimeout: 300_000 },
});
