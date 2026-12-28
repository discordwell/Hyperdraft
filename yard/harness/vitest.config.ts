// The harness's own tests: `pnpm vitest run --config harness/vitest.config.ts`, or `vitest run` in this folder. They had no
// config until 28 December 2026, and so five seconds a test: with 44 jobs on 16 cores another one of them failed each time.
import { defineConfig } from "vitest/config";
import { tmpTest } from "../packages/tmp/src/vitest.ts";

export default defineConfig({
  root: import.meta.dirname,
  test: { ...tmpTest, include: ["test/**/*.test.ts"], testTimeout: 600_000, hookTimeout: 600_000 },
});
