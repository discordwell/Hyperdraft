// The hosted site's browser check (docs/yard/site/DESIGN.md 7.3): e2e/site.spec.ts against a site already running at
// YARD_SITE_URL (scripts/roguelike/local-site.sh up), so no server is started here.
//
//   YARD_SITE_URL=http://127.0.0.1:8130 pnpm exec playwright test -c playwright.site.config.ts

import { defineConfig } from "@playwright/test";
import { LAUNCH } from "./gfx/browser.ts";

export default defineConfig({
  testDir: "e2e",
  testMatch: "site.spec.ts",
  timeout: 300_000,
  workers: 1,
  reporter: [["list"]],
  outputDir: "test-results/site",
  use: { viewport: { width: 1440, height: 900 }, actionTimeout: 10_000, launchOptions: LAUNCH },
});
