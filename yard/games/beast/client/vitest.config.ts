// The client's own tests (the client template's; a game's T7 copies the folder, and `pnpm gfx` runs them beside the
// game's build, as a stage's end runs them when its merge changes the game's rules). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts
// React comes from the shell's package, as the client's tsconfig says: pnpm hoists nothing to yard/node_modules.
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import { acts } from "../../../packages/shell/test/acts.ts";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules");

// The files share a worker, which loads the game, the shell and the pictures once for all of them: a file leaves nothing
// behind it. Those that press a page have the other half of React (react-half.ts), so another worker. One that mocks a
// module, or stands a page of its own under React, has a worker to itself (as in yard/vitest.config.ts).
const FILES = globSync("test/**/*.test.{ts,tsx}", { cwd: import.meta.dirname }).sort();
const groupOf = (f: string): "alone" | "pressed" | "drawn" => {
  const file = join(import.meta.dirname, f);
  return /\bvi\.mock\(|Object\.assign\(globalThis\b/.test(readFileSync(file, "utf8")) ? "alone" : acts(file) ? "pressed" : "drawn";
};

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
    setupFiles: [...tmpTest.setupFiles, join(import.meta.dirname, "../../../packages/shell/test/react-half.ts"), join(import.meta.dirname, "test/uncompared.ts")],
    // As the rules' tests have it (yard/vitest.config.ts): a loaded machine slows a test and never fails it.
    testTimeout: 600_000,
    // Room for what a page leaves behind it: a twentieth of the time went on clearing it away.
    execArgv: ["--max-semi-space-size=64"],
    projects: (["alone", "drawn", "pressed"] as const).map((name) => ({ extends: true, test: { name, include: FILES.filter((f) => groupOf(f) === name), isolate: name === "alone" } })),
  },
});
