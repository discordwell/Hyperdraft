// A card lifted a little and let go (ui/drag.ts). Slowly: it springs back, and the browser's click after the small drag
// presses nothing, so the card is not also picked up. Quickly: it was meant as a click, and picks the card up once. By
// finger and by mouse, on a fight of the game served whose hand card picks up on a tap (skipped where none does), in both
// browsers. The store's rules are test/drag-click.test.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point } from "./finger.ts";
import { AIMED, cardsUp, fightWhere, finger, handOfPresses, opened, revision } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

/** A hand card a tap picks up (an aim control holds it), whole under its centre; null where the fight has none. */
const pickable = (): Point | null => {
  for (const b of document.querySelectorAll<HTMLElement>('[data-control="aim"]:not(:disabled)')) {
    const card = b.querySelector<HTMLElement>("[data-card-zone=hand]");
    if (card === null) continue;
    const r = card.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height * 0.6;
    if (document.elementFromPoint(x, y)?.closest("[data-card-zone=hand]") === card) return { x, y };
  }
  return null;
};

/** A fight with a hand card a tap picks up, or a skip where the game's fights have none (the bench places by a drag). */
async function pickableFight(page: Page): Promise<Point> {
  await opened(page);
  const at = await fightWhere(page, pickable, handOfPresses, AIMED).catch(() => null);
  test.skip(at === null, "no hand card of the game's fights picks up on a tap");
  return at!;
}

const picked = async (page: Page) => (await cardsUp(page)).length;

/** Waits for the card's spring back to land and any click the page might take. */
const settle = (page: Page) => page.waitForTimeout(500);
/** Longer than a press that is a click lasts (ui/drag.ts `CLICK`). */
const SLOW = 260;
/** Makes a press that is as quick as a click. One that a busy machine drew out sprang back, and is made again. */
async function quickly(page: Page, press: () => Promise<void>): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { lasted: number }, at: Partial<Record<string, number>> = {};
    for (const type of ["pointerdown", "pointerup"]) addEventListener(type, (e) => ((at[type] = e.timeStamp), type === "pointerup" && (w.lasted = e.timeStamp - at["pointerdown"]!)), { capture: true });
  });
  for (let n = 0; n < 8; n++) {
    await press();
    await settle(page);
    if ((await page.evaluate(() => (window as unknown as { lasted: number }).lasted)) < 190) return;
  }
  test.skip(true, "this machine makes no press as quick as a click");
}

// Regression (shell-touch verify, 2026-12-19): a finger lifted a card 7 px and let go; it sprang back, and the
// browser's click reached the card too, which picked it up.
test("a finger lifts a card 8 px and lets go: it springs back and is not picked up; a quick one was a tap, and picks it up", async ({ page, browserName }) => {
  const at = await pickableFight(page);
  const f = await finger(page, browserName);
  const before = await revision(page);
  await f.down(at);
  for (let i = 1; i <= 4; i++) await f.move({ x: at.x, y: at.y - 2 * i });
  await page.waitForTimeout(SLOW);
  const lifted = await page.evaluate(() => document.querySelector("[data-drag-ghost]") !== null);
  await f.up();
  test.skip(!lifted, "a finger lifts a card of this hand only out of the row by its top (ui/hand/finger.ts `atOnce`): one that slips on its card is a tap");
  await settle(page);
  expect(await picked(page), "no card picked up by the drag's click").toBe(0);
  expect(await revision(page)).toBe(before);
  await quickly(page, async () => {
    await f.down(at);
    await f.move({ x: at.x, y: at.y - 8 });
    await f.up();
  });
  expect(await picked(page)).toBe(1);
  expect(await revision(page)).toBe(before);
});

test.describe("by mouse", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
  test("a mouse lifts a card 8 px and lets go: it springs back and is not picked up", async ({ page }) => {
    const at = await pickableFight(page);
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    for (let i = 1; i <= 4; i++) await page.mouse.move(at.x, at.y - 2 * i);
    await page.waitForTimeout(SLOW);
    await page.mouse.up();
    await settle(page);
    expect(await picked(page), "no card picked up by the drag's click").toBe(0);
    await page.mouse.click(at.x, at.y);
    await expect.poll(() => picked(page)).toBe(1);
  });

  // Regression (a game's lead, 2026-12-23): of eight clicks by a mouse still going, 8 px on as its button came up, none
  // picked its card up. And a card raised over its row stands over the table: such a click on its head played it.
  test("a click by a mouse still going picks the card up once, and spends nothing, wherever on it", async ({ page }) => {
    const at = await pickableFight(page);
    const before = await revision(page);
    await page.mouse.move(at.x, at.y);
    await page.waitForTimeout(400);
    // Where a card pointed at is raised, its head too.
    const head = await page.evaluate(() => {
      const r = document.querySelector("[data-raised]")?.getBoundingClientRect();
      return r === undefined ? null : { x: r.left + r.width / 2, y: r.top + 20 };
    });
    for (const p of head === null ? [at] : [at, head]) {
      // Up the card, so that the head stays raised under the pointer. One laid back lies in the row till the mouse stirs on it.
      await quickly(page, async () => {
        await page.mouse.move(at.x + 2, at.y);
        await page.mouse.move(at.x, at.y);
        if (head !== null) await expect(page.locator("[data-raised]")).toHaveCount(1);
        await page.mouse.move(p.x, p.y, { steps: 6 });
        await page.mouse.down();
        await page.mouse.move(p.x - 6, p.y - 6, { steps: 2 });
        await page.mouse.up();
      });
      expect([await picked(page), await revision(page)]).toEqual([1, before]);
      // It is put back by the same.
      await page.mouse.move(at.x, at.y);
      await page.mouse.click(at.x, at.y);
      await expect.poll(() => picked(page)).toBe(0);
    }
  });
});
