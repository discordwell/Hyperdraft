// The shell's slow tests (`*.soak.test.ts`: whole fixture runs at every speed, a reload after every step, undo and redo
// through many runs), apart from its unit tests as the root config keeps soaks apart from `pnpm game`:
//   node_modules/.bin/vitest run --config packages/shell/vitest.soak.config.ts   (from yard/)
import { defineConfig } from "vitest/config";
import { tmpTest } from "../tmp/src/vitest.ts";

export default defineConfig({
  root: import.meta.dirname,
  test: { ...tmpTest, include: ["test/**/*.soak.test.ts"], exclude: ["**/node_modules/**"], testTimeout: 600_000 },
});
