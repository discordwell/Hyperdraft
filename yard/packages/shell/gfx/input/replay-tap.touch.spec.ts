// A press during a replay the player did not start (the foe's turn after END TURN; app/App.tsx, app/store.ts). By finger:
// a tap on a control ends the replay and goes on to that control, when it is still there and live (one tap opens the
// deck during the foe's turn); a tap on END TURN during the foe's turn ends the replay and no turn that has not begun.
// By mouse, as pinned on the desk (store.test.ts, §6.10): a press only skips, and the still moment after the replay
// holds every control that commits, so END TURN pressed again ends no new turn. On a fight of the game served, the clock
// held so the replay plays until the page ends it, in both browsers.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point, Win } from "./finger.ts";
import { fightWhere, finger, opened, revision } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

type Spots = { readonly end: Point; readonly deck: Point | null };

const spots = (): Spots | null => {
  const centre = (el: Element | null): Point | null => {
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    const p = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    return document.elementFromPoint(p.x, p.y)?.closest("button, [data-control]") === el ? p : null;
  };
  const end = centre(document.querySelector("button[data-move-on][data-action-key]:not(:disabled)"));
  if (end === null) return null;
  return { end, deck: centre(document.querySelector('[data-control="deck"]')) };
};

const busy = (page: Page) => page.evaluate(() => document.body.getAttribute("data-busy") === "true");
const deckOpen = (page: Page) => page.evaluate(() => document.querySelector("[data-region=drawer-deck]") !== null);

/** The fight at rest with its clock held, then END TURN pressed by the way given: the foe's turn plays until ended. */
async function foesTurn(page: Page, press: (p: Point) => Promise<void>): Promise<Spots & { readonly after: number }> {
  await opened(page, "hooks=1&motion=light&frozen=1");
  const s = await fightWhere(page, spots);
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  const before = await revision(page);
  await press(s.end);
  await expect.poll(() => busy(page), { message: "the foe's turn plays after END TURN" }).toBe(true);
  const after = await revision(page);
  expect(after).toBeGreaterThan(before);
  return { ...s, after };
}

test.describe("by finger", () => {
  // Regression (Everybody Back In's touch player, 2026-12-20): a tap during the foe's turn ended the NEXT turn.
  test("a tap on END TURN during the foe's turn ends the replay and no turn not yet begun", async ({ page, browserName }) => {
    const f = await finger(page, browserName);
    const tapAt = async (p: Point) => {
      await f.down(p);
      await f.up();
    };
    const t = await foesTurn(page, tapAt);
    await tapAt(t.end);
    await expect.poll(() => busy(page), { message: "the tap ended the foe's turn" }).toBe(false);
    await page.waitForTimeout(600);
    expect(await revision(page), "the new turn was not ended").toBe(t.after);
  });

  // Regression (three games' touch players, 2026-12-19 and 20): the first tap after END TURN, a buy or a page's arrival
  // only skipped the replay; what it was meant for took a second tap.
  test("a tap on the deck during the foe's turn ends the replay and opens the deck, in one tap", async ({ page, browserName }) => {
    const f = await finger(page, browserName);
    const tapAt = async (p: Point) => {
      await f.down(p);
      await f.up();
    };
    const t = await foesTurn(page, tapAt);
    test.skip(t.deck === null, "the fight draws no deck control");
    await tapAt(t.deck!);
    await expect.poll(() => busy(page), { message: "the tap ended the foe's turn" }).toBe(false);
    await expect.poll(() => deckOpen(page), { message: "and opened the deck" }).toBe(true);
    expect(await revision(page)).toBe(t.after);
  });
});

test.describe("by mouse, as on the desk", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
  test("a click on END TURN during the foe's turn skips, and the turn after it is not ended", async ({ page }) => {
    const click = (p: Point) => page.mouse.click(p.x, p.y);
    const t = await foesTurn(page, click);
    await click(t.end);
    await click(t.end);
    await expect.poll(() => busy(page), { message: "two clicks end the foe's turn" }).toBe(false);
    await click(t.end);
    await page.waitForTimeout(600);
    expect(await revision(page), "the new turn was not ended: its controls are still a moment").toBe(t.after);
  });

  test("a click on the deck during the foe's turn only skips (the desk's rule, unchanged)", async ({ page }) => {
    const click = (p: Point) => page.mouse.click(p.x, p.y);
    const t = await foesTurn(page, click);
    test.skip(t.deck === null, "the fight draws no deck control");
    await click(t.deck!);
    await page.waitForTimeout(400);
    expect(await deckOpen(page), "the click skipped and opened nothing").toBe(false);
  });
});
