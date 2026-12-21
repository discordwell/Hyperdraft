// The graphics loop's Playwright suite for a game on the shell (loops/client.ts `gfxInputPlan`): `input`, the
// interaction a frame cannot show, each on a loaded state, never a whole game. It serves the build of the game
// YARD_GAME names (`pnpm gfx:input --game <id>` sets it), or the contract page (gfx/test/page) with none, on port 4831,
// and draws on the GPU (Playwright's Chromium in its new headless mode, gfx/browser.ts). Copied from the first game's
// client (packages/client/gfx/playwright.config.ts), cut of its drawn galleries.

import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";
import { clientOf, readManifest } from "../../core/node/manifest.ts";
import { LAUNCH } from "./browser.ts";
import { SUBPATH } from "./serve.ts";

/** YARD_GFX_PORT moves it, so two worktrees on one machine can run the loop side by side. */
const PORT = Number(process.env["YARD_GFX_PORT"] ?? 4831);

/** A touch screen with no mouse, held landscape at the smallest size the design box is drawn whole (a tablet's). */
const TOUCH = { hasTouch: true, isMobile: true, viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2 } as const;

/** The build served: the game's, or the contract page. */
function dist(): string {
  const id = process.env["YARD_GAME"];
  if (id === undefined || id === "") return fileURLToPath(new URL("test/page/", import.meta.url));
  const m = readManifest(id);
  const c = clientOf(m);
  if (c === null || c.kind !== "shell") throw new Error(`${id}'s client is not one the shell draws`);
  return join(m.root, c.dist);
}

export default defineConfig({
  testMatch: "*.spec.ts",
  timeout: 60_000,
  fullyParallel: true,
  workers: 2,
  reporter: [["list"]],
  outputDir: "out/results",
  use: {
    baseURL: `http://127.0.0.1:${PORT}${SUBPATH}`,
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
    actionTimeout: 10_000,
    launchOptions: LAUNCH,
  },
  projects: [
    { name: "input", testDir: "input", testIgnore: "*.touch.spec.ts" },
    // A finger on the page (the YARD kit's touch rules, DESIGN 1.1): a touch screen at a tablet's landscape size, in
    // Chromium, whose touches the specs send through the DevTools protocol (`Input.dispatchTouchEvent`, the browser's own
    // gestures), and in WebKit, whose touches they send as touch pointer events and whose `touch-action` they read.
    // WebKit takes no `channel` (LAUNCH's is Chromium's). `pnpm gfx:input` runs `--project=input` alone; `pnpm gfx` and
    // `pnpm full` run their `phone-*` specs for a game drawn in the phone form (loops/client.ts `phoneRun`).
    { name: "touch-chromium", testDir: "input", testMatch: "*.touch.spec.ts", use: { ...TOUCH } },
    { name: "touch-webkit", testDir: "input", testMatch: "*.touch.spec.ts", use: { ...TOUCH, browserName: "webkit", launchOptions: {} } },
  ],
  webServer: {
    command: `node serve.ts ${PORT} ${dist()}`,
    url: `http://127.0.0.1:${PORT}${SUBPATH}index.html`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
