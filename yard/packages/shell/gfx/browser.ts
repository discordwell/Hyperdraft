// The browser the graphics loop draws in: Playwright's Chromium in its new headless mode, which renders WebGL on the
// machine's GPU (ANGLE on Metal here). Playwright's default headless shell renders it in software (SwiftShader).
// Copied from the first game's client (packages/client/gfx/browser.ts).

import type { Browser, LaunchOptions } from "@playwright/test";
import { chromium } from "@playwright/test";

export const LAUNCH: LaunchOptions = { channel: "chromium" };

export function launch(): Promise<Browser> {
  return chromium.launch(LAUNCH);
}

/** The page's address with the test hooks and time held (page.ts ShellHooks). */
export const FROZEN_PAGE = "index.html?hooks=1&frozen=1";
