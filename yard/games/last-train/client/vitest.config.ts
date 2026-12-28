// The client's own tests (the client template's; a game's T7 copies the folder, and `pnpm gfx` runs them beside the
// game's build, as a stage's end runs them when its merge changes the game's rules). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts
// React and Pixi come from the shell's package, as the client's tsconfig says: pnpm hoists nothing to yard/node_modules.
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules");

export default defineConfig({
  root: import.meta.dirname,
  resolve: { alias: [{ find: /^(react|react-dom|pixi\.js)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: {
    // One worker keeps the game, the shell and the pictures loaded for all its files: a file leaves nothing behind it.
    isolate: false,
    ...tmpTest,
    setupFiles: [...tmpTest.setupFiles, "test/leaves-nothing.ts"],
    include: ["test/**/*.test.tsx"],
    exclude: ["**/node_modules/**"],
    testTimeout: 300_000,
    hookTimeout: 300_000,
  },
});
