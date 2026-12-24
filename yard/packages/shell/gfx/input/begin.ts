// What a player presses to begin a run from a title, in order: one control where the title has its difficulties itself
// (src/app/begins.ts), else NEW RUN, the difficulty and START. None for a title that has neither.

import type { Page } from "@playwright/test";
import type { Difficulty } from "../../src/game.ts";
import { WAY_CONTROL } from "../../src/app/begins.ts";

const control = (name: string): string => `[data-control="${name}"]`;
export const NEW_RUN = control("new-run");
/** The control a run begins at, on a title of either kind. */
export const TITLE_BEGINS = `:is(${NEW_RUN}, ${control(WAY_CONTROL.regular)})`;

/** Whether the title begins a run itself, and leads to no page behind it. */
export const isDirect = async (page: Page): Promise<boolean> => (await page.locator(control(WAY_CONTROL.regular)).count()) > 0;

export async function waysIn(page: Page, difficulty: Difficulty = "regular"): Promise<readonly string[]> {
  if (await isDirect(page)) return [control(WAY_CONTROL[difficulty])];
  return (await page.locator(NEW_RUN).count()) === 0 ? [] : [NEW_RUN, `[data-setting="difficulty-${difficulty}"]`, control("start")];
}
