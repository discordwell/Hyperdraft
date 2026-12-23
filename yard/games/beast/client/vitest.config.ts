// The client's own tests (the client template's; a game's T7 copies the folder, and `pnpm gfx` runs them beside the
// game's build, as a stage's end runs them when its merge changes the game's rules). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts
// React comes from the shell's package, as the client's tsconfig says: pnpm hoists nothing to yard/node_modules.
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules");

export default defineConfig({
  root: import.meta.dirname,
  // Pages are drawn by the React a player's browser runs, its production half: the development one spent a third of the
  // time of a file that draws many on its own warnings, which no test reads (2026-12-23). `act` stands only in that one:
  // a test that needs it asks for it by script-twice.test.tsx's `vi.hoisted` lines. The client's own checks in
  // development (`import.meta.env.DEV`) stay on.
  oxc: { jsx: { development: false } },
  resolve: { alias: [{ find: /^(react|react-dom|three)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: {
    ...tmpTest,
    env: { NODE_ENV: "production" },
    include: ["test/**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**"],
    // As the rules' tests have it (yard/vitest.config.ts): a loaded machine slows a test and never fails it.
    testTimeout: 600_000,
  },
});
