// The client's own tests (the client template's; a game's T7 copies the folder, and `pnpm gfx` runs them beside the
// game's build, as a stage's end runs them when its merge changes the game's rules). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts
// React comes from the shell's package, as the client's tsconfig says: pnpm hoists nothing to yard/node_modules. So does
// three, which the look's code imports (client/skin, T6 r3).
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules"), TESTS = "test/**/*.test.{ts,tsx}";
/** A mock, or a module loaded anew, would reach the files after it. */
const MOCKS = globSync(TESTS, { cwd: import.meta.dirname }).filter((f) => /\bvi\.(mock|doMock|resetModules)\(/.test(readFileSync(join(import.meta.dirname, f), "utf8")));
const test = {
  // The pages between two fights come behind the title (laid.tsx): a test that draws one has them.
  setupFiles: [...tmpTest.setupFiles, "test/between.ts"],
  testTimeout: 300_000,
};

export default defineConfig({
  root: import.meta.dirname,
  // three by its own module: what reads a figure's file (three/examples) takes that one, and there is to be one of it.
  resolve: { alias: [{ find: /^three$/, replacement: `${SHELL}/three/build/three.module.js` }, { find: /^(react|react-dom|three)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: {
    globalSetup: tmpTest.globalSetup,
    // One worker keeps the game and its pages loaded for all its files: a file leaves nothing behind it.
    projects: [
      { extends: true, test: { ...test, name: "pages", include: [TESTS], exclude: ["**/node_modules/**", ...MOCKS], isolate: false } },
      { extends: true, test: { ...test, name: "mocks", include: MOCKS } },
    ],
  },
});
