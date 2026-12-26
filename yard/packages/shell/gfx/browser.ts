// The browser the graphics loop draws in: Playwright's Chromium in its new headless mode, which renders WebGL on the
// machine's GPU (ANGLE on Metal here). Playwright's default headless shell renders it in software (SwiftShader).
// Copied from the first game's client (packages/client/gfx/browser.ts). It opens in the machine's browser slot, held
// until it disconnects (slots.browsers; ask delve T7-browser-slot), so a browser tool run alone waits its turn as a loop
// does; under a loop or a gate that holds the slot it takes none.

import { existsSync } from "node:fs";
import { basename } from "node:path";
import type { Browser, LaunchOptions } from "@playwright/test";
import { chromium, webkit } from "@playwright/test";
import { openInSlot } from "../../lock/src/index.ts";

/** Playwright's own, or the machine's Chrome where Playwright's was never downloaded. */
export const LAUNCH: LaunchOptions = { channel: existsSync(chromium.executablePath()) ? "chromium" : "chrome" };

/** `more`: what a tool asks of it beside its flags, such as the machine's own Chrome (`channel`). */
export function launch(args: readonly string[] = [], more: LaunchOptions = {}): Promise<Browser> {
  return openInSlot(`a browser of ${basename(process.argv[1] ?? "node")}`, () => chromium.launch({ ...LAUNCH, ...more, args: [...args] }));
}

/** Safari's engine, where the machine has Playwright's build of it. */
export const launchWebkit = (): Promise<Browser> => webkit.launch();

/** The page's address with the test hooks and time held (page.ts ShellHooks). */
export const FROZEN_PAGE = "index.html?hooks=1&frozen=1";
