// The browser the graphics loop draws in: Playwright's Chromium in its new headless mode, which renders WebGL on the
// machine's GPU (ANGLE on Metal here). Playwright's default headless shell renders it in software (SwiftShader): an
// open fight screen there cost 10 cores before the stage learned to render only on change (notes/loops-gfx.notes.md).

import { existsSync } from "node:fs";
import type { Browser, LaunchOptions } from "@playwright/test";
import { chromium } from "@playwright/test";

/** Playwright's own, or the machine's Chrome where Playwright's was never downloaded. */
export const LAUNCH: LaunchOptions = { channel: existsSync(chromium.executablePath()) ? "chromium" : "chrome" };

export function launch(): Promise<Browser> {
  return chromium.launch(LAUNCH);
}

/** The page's address for a frozen page with the test hooks (main.tsx). */
export const FROZEN_PAGE = "index.html?hooks=1&frozen=1";
