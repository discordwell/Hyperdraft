// Beast's client's own tests (the T7 architect, 2026-12-11): each unit of the slice keeps its regression tests in
// test/<unit>.test.tsx. `pnpm gfx --game beast` runs them (loops/client.ts gfxPlan); by hand, from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/<file>
// Their types: node_modules/.bin/tsc -p games/beast/client/test. React comes from the shell's package, as the
// client's tsconfig says: pnpm hoists nothing to yard/node_modules, so a test that imports a page needs the alias.
import { join } from "node:path";
import { defineConfig } from "vitest/config";

const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules");

export default defineConfig({
  root: import.meta.dirname,
  resolve: { alias: [{ find: /^(react|react-dom|three)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  test: {
    include: ["test/**/*.test.tsx"],
    exclude: ["**/node_modules/**"],
    testTimeout: 300_000,
  },
});
