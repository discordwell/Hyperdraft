// The graphics loop's Playwright suites (loops/README.md): `drawn`, states a hook draws with no save behind them
// (the lead gallery and the largest words), run by `pnpm gfx` after its frames; and `input`, what only a browser shows of
// a press (a real finger, a right click, a scroll kept, a drawing buffer, a page without WebGL), run by `pnpm gfx:input`,
// each on a handful of loaded states, never a whole game. Both serve the built site on port 4831 and draw on the GPU
// (Playwright's Chromium in its new headless mode, gfx/browser.ts), four workers.

import { defineConfig } from "@playwright/test";
import { LAUNCH } from "./browser.ts";

/** YARD_GFX_PORT moves it, so two worktrees on one machine can run the loop side by side. */
const PORT = Number(process.env["YARD_GFX_PORT"] ?? 4831);

/** A phone held sideways: its landscape viewport at scale 1, a touch screen, ratio 3. */
const PHONE = { hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 }, deviceScaleFactor: 3 } as const;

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
    { name: "input", testDir: "input", testIgnore: "*.touch.spec.ts" },
    // A phone held sideways (the YARD kit's phone form and touch rules, DESIGN 1.1): a touch screen at 844 by 390, in
    // Chromium, whose touches the specs send through the DevTools protocol (gfx/input/finger.ts), and in WebKit, whose
    // touches they send as touch pointer events. WebKit takes no `channel` (LAUNCH's is Chromium's).
    { name: "touch-chromium", testDir: "input", testMatch: "*.touch.spec.ts", use: { ...PHONE } },
    { name: "touch-webkit", testDir: "input", testMatch: "*.touch.spec.ts", use: { ...PHONE, browserName: "webkit", launchOptions: {} } },
  ],
  webServer: {
    command: `node ../e2e/serve.ts ${PORT}`,
    url: `http://127.0.0.1:${PORT}/play/yard-noir/index.html`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
