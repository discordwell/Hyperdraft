// The drawings' dump (drawings.test.tsx), run through vite as the client is, so the finals' glob and the stand-ins load.
// React and three are the shell's (the client's art table names the look's Theatre, which imports both).
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../../packages/tmp/src/vitest.ts";

const SHELL = join(import.meta.dirname, "../../../../packages/shell/node_modules");

export default defineConfig({
  root: import.meta.dirname,
  resolve: { alias: [{ find: /^(react|react-dom|three|pixi\.js)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: { ...tmpTest, include: ["drawings.test.tsx"], testTimeout: 120_000 },
});
