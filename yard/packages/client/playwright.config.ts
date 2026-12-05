// `pnpm full` (loops/full.ts): the integration specs that play the game through
// the page (SPEC §14, §15): the client built, dist/ served under a subpath, e2e/
// run in the Chromium @playwright/test 1.65.0 installed, in its new headless
// mode on the GPU (gfx/browser.ts; the headless shell rendered WebGL in software).
// The graphics loop's suites are gfx/playwright.config.ts.

import { defineConfig } from "@playwright/test";
import { LAUNCH } from "./gfx/browser.ts";

// YARD_E2E_PORT lets two e2e runs share the machine without sharing a port or a results folder
// (one run clearing test-results/ under another broke its trace once).
const PORT = Number(process.env["YARD_E2E_PORT"] ?? 4318);

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.spec.ts",
  timeout: 300_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  outputDir: `test-results/${PORT}`,
  use: {
    baseURL: `http://127.0.0.1:${PORT}/play/yard-noir/`,
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
    // A control that cannot be pressed within 10 s is a stuck state.
    actionTimeout: 10_000,
    launchOptions: LAUNCH,
  },
  webServer: {
    command: `node e2e/serve.ts ${PORT}`,
    url: `http://127.0.0.1:${PORT}/play/yard-noir/index.html`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
