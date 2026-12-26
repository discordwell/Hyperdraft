// The shell's list of cards (ui/CardsBeside.tsx) in a real page, by the mouse: pointing at a card shows it large in a fixed place
// beside the list, a press picks it and spends nothing, and the button by the large one does it (as asked for every game,
// 2026-12-23). How the list is cut and what its cards say is test/cards-beside.test.tsx's.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { pageFrames } from "../frames.ts";
import { revision } from "./finger.ts";

type Win = { __yard: ShellHooks };
const LIST = "[data-cards-beside]", PICK = `${LIST} [data-control^="pick-out:"]`, DOES = `${LIST} [data-list-act] button`;

/** Opens the first frame whose page is such a list; false where the game scripts none. */
async function openList(page: Page): Promise<boolean> {
  await page.goto("index.html?hooks=1&frozen=1&motion=off&nowebgl=1");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  for (const f of (await pageFrames(page)).filter((x) => x.save !== null && !x.tags.some((t) => /^page:(?:fight|run)/.test(t)))) {
    await page.evaluate(async ({ save, tags }) => {
      const y = (window as unknown as Win).__yard;
      await y.loadSave(save);
      await y.place(tags);
      await y.settled();
    }, f);
    if ((await page.locator(DOES).count()) > 0 && (await page.locator(PICK).count()) > 1) return true;
  }
  return false;
}

/** The cards that stand large now: which, where, and with how many marks of what is new. */
const large = (page: Page) =>
  page.locator(`${LIST} [data-beside]`).evaluateAll((all) =>
    all.map((e) => {
      const r = e.getBoundingClientRect();
      return { is: e.getAttribute("data-beside"), title: e.querySelector("[data-card]")?.getAttribute("data-card"), at: [r.x, r.y, r.width, r.height], marks: e.querySelectorAll(".card-new, .card-cost[data-new]").length };
    }),
  );

test("a press picks a card and spends nothing, it stays large while the pointer crosses others, and the button does it", async ({ page }) => {
  test.skip(!process.env["YARD_GAME"], "no game is served: the contract page has no list");
  test.skip(!(await openList(page)), "the game scripts no page with the shell's list");
  const was = await revision(page), picks = page.locator(PICK), does = page.locator(DOES);
  await expect(does).toBeDisabled();
  await picks.nth(1).click();
  const picked = await large(page);
  await picks.nth(0).hover();
  expect(await large(page)).toEqual(picked);
  if (picked.length > 1) expect(picked.map((p) => p.marks > 0), "what is new is marked on tomorrow's card alone").toEqual([false, true]);
  // A second press on the card is no way round the button.
  await picks.nth(1).dblclick();
  expect(await revision(page)).toBe(was);
  await does.click();
  expect(await revision(page)).not.toBe(was);
});
