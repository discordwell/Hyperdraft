// A card lifted a little and let go (ui/drag.ts): it springs back, and the browser's click after the small drag presses
// nothing, so the card is not also picked up. By finger and by mouse, on a fight of the game served whose hand card picks
// up on a tap (the template's AimButton; skipped where none does), in both browsers. The store's rules are
// test/drag-click.test.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point } from "./finger.ts";
import { fightWhere, finger, opened, revision } from "./finger.ts";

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
  const at = await fightWhere(page, pickable).catch(() => null);
  test.skip(at === null, "no hand card of the game's fights picks up on a tap");
  return at!;
}

const picked = (page: Page) => page.evaluate(() => document.querySelectorAll('[data-card-zone=hand][data-selected="true"]').length);

/** Waits for the card's spring back to land and any click the page might take. */
const settle = (page: Page) => page.waitForTimeout(500);

// Regression (shell-touch verify, 2026-12-19): a finger lifted a card 7 px and let go; it sprang back, and the
// browser's click reached the card too, which picked it up.
test("a finger lifts a card 8 px and lets go: it springs back and is not picked up", async ({ page, browserName }) => {
  const at = await pickableFight(page);
  const f = await finger(page, browserName);
  const before = await revision(page);
  await f.down(at);
  for (let i = 1; i <= 4; i++) await f.move({ x: at.x, y: at.y - 2 * i });
  await f.up();
  await settle(page);
  expect(await picked(page), "no card picked up by the drag's click").toBe(0);
  expect(await revision(page)).toBe(before);
  // A tap still picks it up.
  await f.down(at);
  await f.up();
  await expect.poll(() => picked(page)).toBe(1);
});

test.describe("by mouse", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
  test("a mouse lifts a card 8 px and lets go: it springs back and is not picked up", async ({ page }) => {
    const at = await pickableFight(page);
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    for (let i = 1; i <= 4; i++) await page.mouse.move(at.x, at.y - 2 * i);
    await page.mouse.up();
    await settle(page);
    expect(await picked(page), "no card picked up by the drag's click").toBe(0);
    await page.mouse.click(at.x, at.y);
    await expect.poll(() => picked(page)).toBe(1);
  });
});
