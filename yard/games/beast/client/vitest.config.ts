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
  // Pages are drawn by React's production half (react-half.ts), and so is the JSX made for it. The client's own checks in
  // development (`import.meta.env.DEV`) stay on.
  oxc: { jsx: { development: false } },
  // three by its own file: by its folder it would come as its old-style half, and what reads a figure's file (three/examples)
  // brings the other, whose bones and meshes are no bones and meshes to the game.
  resolve: { alias: [{ find: /^three$/, replacement: `${SHELL}/three/build/three.module.js` }, { find: /^(react|react-dom|three)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: {
    ...tmpTest,
    setupFiles: [...tmpTest.setupFiles, join(import.meta.dirname, "../../../packages/shell/test/react-half.ts")],
    include: ["test/**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**"],
    // As the rules' tests have it (yard/vitest.config.ts): a loaded machine slows a test and never fails it.
    testTimeout: 600_000,
  },
});
