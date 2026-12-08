// The graphics loop's Playwright suites (loops/README.md): `drawn`, states a hook draws with no save behind them (the
// card and lead galleries, the symbol sheet), run by `pnpm gfx` after its frames; and `input`, the interaction a frame
// cannot show (drag, aim, keys, touch, tooltips, drawers, motion on a clock the test steps), run by `pnpm gfx:input`,
// each on a handful of loaded states, never a whole game. Both serve the built site on port 4831 and draw on the GPU
// (Playwright's Chromium in its new headless mode, gfx/browser.ts), four workers.

import { defineConfig } from "@playwright/test";
import { LAUNCH } from "./browser.ts";

/** YARD_GFX_PORT moves it, so two worktrees on one machine can run the loop side by side. */
const PORT = Number(process.env["YARD_GFX_PORT"] ?? 4831);

export default defineConfig({
  testMatch: "*.spec.ts",
  timeout: 60_000,
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  outputDir: "out/results",
  use: {
    baseURL: `http://127.0.0.1:${PORT}/play/yard-noir/`,
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
    actionTimeout: 10_000,
    launchOptions: LAUNCH,
  },
  projects: [
    { name: "drawn", testDir: "drawn" },
    { name: "input", testDir: "input" },
  ],
  webServer: {
    command: `node ../e2e/serve.ts ${PORT}`,
    url: `http://127.0.0.1:${PORT}/play/yard-noir/index.html`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
