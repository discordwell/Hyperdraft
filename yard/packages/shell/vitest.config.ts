// The shell's unit tests (`pnpm --filter @yard/shell test`, and the graphics loop for a game the shell draws). They are
// apart from the root config's tiers: `pnpm game` never runs them, and `pnpm client:test` is the first game's client.
// The stage's tests are under test/stage/, the frames runner's and the walker's under gfx/test/, the rest under test/;
// a test that needs a browser is a gfx spec instead.
import { defineConfig } from "vitest/config";
import { tmpTest } from "../tmp/src/vitest.ts";

export default defineConfig({
  // Its own folder, whatever folder it is run from.
  root: import.meta.dirname,
  test: {
    ...tmpTest,
    include: ["test/**/*.test.ts", "test/**/*.test.tsx", "gfx/test/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/*.soak.test.ts"],
    testTimeout: 60_000,
  },
});
