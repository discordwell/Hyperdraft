// What the specs of the way back share (way-back.spec.ts, way-back.touch.spec.ts): a run some steps on, and the list UNDO
// opens (ui/WayBack.tsx) as it stands on the page.

import type { Page } from "@playwright/test";
import { test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { pageFrames } from "../frames.ts";

type Win = { __yard: ShellHooks };

export const UNDO = '[data-control="undo"]', LIST = '[data-region="way-back"]', LINE = "[data-way]";

export const here = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.here());
export const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());
export const settled = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.settled());

/** Opens the first fight on Regular the game scripts and plays `steps` of it: where the run stood before each, and where it stands. Skips a game whose fight has no UNDO. */
export async function played(page: Page, steps = 5): Promise<(string | null)[]> {
  await page.goto("index.html?hooks=1&nowebgl=1");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("instant"));
  for (const f of await pageFrames(page)) {
    if (f.save === null || !f.tags.includes("page:fight") || f.tags.some((t) => /^(moment|drawer|intro|scene|staging|lesson)/.test(t))) continue;
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s as never), f.save);
    const stood = await page.evaluate(async (most) => {
      const { __yard } = window as unknown as Win, out = [__yard.here()];
      for (let i = 0; i < most; i++) {
        // On through the fight: whatever is legal that is no turn's end, else the end; never past the fight's own page.
        const on = __yard.ahead().filter((a) => a.page === "fight"), next = on.find((a) => !/^end/i.test(a.key)) ?? on[0];
        if (next === undefined || !(await __yard.act(next.key)).ok) break;
        out.push(__yard.here());
      }
      return out;
    }, steps);
    await settled(page);
    // On Regular every step goes back, on Hard some may not.
    if (stood.length === steps + 1 && (await page.locator(UNDO).count()) === 1 && (await page.locator(UNDO).isEnabled()) && (await page.evaluate(() => JSON.stringify((window as unknown as Win).__yard.observation()).includes('"difficulty":"regular"')))) return stood;
  }
  test.skip(true, "the game scripts no fight on Regular that goes on for so many steps with UNDO on its page");
  return [];
}

/** Which moment the list says one stands at, and how many lines it has; null with no list. */
export const list = (page: Page) =>
  page.evaluate(
    ([region, line]) => {
      const el = document.querySelector(region!);
      if (el === null) return null;
      const lines = [...el.querySelectorAll<HTMLElement>(line!)], app = document.querySelector('[data-region="app"]')!.getBoundingClientRect(), menu = el.querySelector('[role="menu"]')!.getBoundingClientRect();
      return { at: lines.filter((l) => l.dataset["wayWhere"] === "here").map((l) => Number(l.dataset["way"])), lines: lines.map((l) => Number(l.dataset["way"])), whole: menu.left >= app.left && menu.right <= app.right && menu.top >= app.top && menu.bottom <= app.bottom };
    },
    [LIST, LINE],
  );
