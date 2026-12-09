// The X4c check's fold check, apart from every tier of tests (`pnpm game` and the shell's own never run it):
//   node_modules/.bin/vitest run --config notes/x4c-check-tools/fold/vitest.config.ts      (from yard/)
import { defineConfig } from "vitest/config";

export default defineConfig({ root: import.meta.dirname, test: { include: ["*.test.ts"], testTimeout: 600_000 } });
