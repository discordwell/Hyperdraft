import { defineConfig } from "vitest/config";

// The test tiers (loops-game, 2026-12-05; loops/README.md):
//   game  the gameplay packages' fast tests, each game's own (games/<id>/test, where `pnpm yard new` puts the scaffold
//         pack's) and the loops' own (loops/*.test.ts), which `pnpm game` runs after every change;
//   soak  their slow tests (`*.soak.test.ts`: whole runs, thousands of encounters, the trace gate), which `pnpm
//         game:soak` runs before a step is called done;
//   client the client's tests (`pnpm client:test`), the graphics side's.
// A test that plays runs carries its own timeout; the tiers' defaults are long so that a loaded machine slows a test
// and never fails it.
const GAMEPLAY = ["core", "mechanics", "content-noir", "content-anchor", "content-plant", "content-probe", "protocol", "sim", "discover", "players", "wiki", "lock"];

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "game",
          include: [...GAMEPLAY.map((p) => `packages/${p}/test/**/*.test.ts`), "games/*/test/**/*.test.ts", "loops/*.test.ts"],
          exclude: ["**/*.soak.test.ts", "**/node_modules/**"],
          testTimeout: 60_000,
        },
      },
      {
        test: {
          name: "soak",
          include: [...GAMEPLAY.map((p) => `packages/${p}/test/**/*.soak.test.ts`), "games/*/test/**/*.soak.test.ts"],
          testTimeout: 600_000,
        },
      },
      {
        test: {
          name: "client",
          include: ["packages/client/test/**/*.test.ts"],
        },
      },
    ],
  },
});
