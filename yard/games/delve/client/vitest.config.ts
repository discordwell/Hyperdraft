// Delve's client's own tests (the T7 architect, 2026-12-09): each unit of the slice keeps its regression tests in
// test/<unit>.test.tsx. No loop runs them yet (ask T7-client-tests to the harness): run them from yard/ with
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts
// Their types: node_modules/.bin/tsc -p games/delve/client/test. React comes from the shell's package, as the
// client's tsconfig says: pnpm hoists nothing to yard/node_modules, so a test that imports a page needs the alias.
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../../packages/tmp/src/vitest.ts";

const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules");

export default defineConfig({
  root: import.meta.dirname,
  // Pages are drawn by the React a player's browser runs, its production half: the development one spent a third of the
  // time of a file that draws many on its own warnings, which no test reads (2026-12-23). `act` stands only in that one: a
  // test that needs it says `vi.hoisted(() => { process.env["NODE_ENV"] = "test"; })`. The client's own checks in
  // development (`import.meta.env.DEV`) stay on.
  oxc: { jsx: { development: false } },
  resolve: { alias: [{ find: /^(react|react-dom|three)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: {
    ...tmpTest,
    env: { NODE_ENV: "production" },
    include: ["test/**/*.test.tsx"],
    exclude: ["**/node_modules/**"],
    // As the rules' tests have it (yard/vitest.config.ts): a loaded machine slows a test and never fails it.
    testTimeout: 600_000,
  },
});
