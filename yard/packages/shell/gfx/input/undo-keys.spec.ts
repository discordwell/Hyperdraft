// Undo's keys in a real page of the game (the owner, 2026-12-22, for every game the shell draws; app/keys.ts): Ctrl+Z and
// Command+Z take a play back; with Shift neither does. UNDO says its word whole in its box. A game with no hand of cards
// (the contract page) skips it.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { pageFrames } from "../frames.ts";
import type { HandRead } from "../hand-walk.ts";
import { readHand } from "../hand-walk.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no hand");

/** The first scripted fight whose hand holds two cards that can be played, loaded and settled, and its hand; null when the game scripts none. */
async function aFight(page: Page): Promise<HandRead | null> {
  await page.goto("index.html?hooks=1&frozen=1&motion=off");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  for (const f of (await pageFrames(page)).filter((x) => x.save !== null && x.tags.includes("page:fight")).slice(0, 12)) {
    await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), f.save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    const h = await readHand(page);
    if (h.kind === "fight" && h.over === null && h.pending === null && h.cards.filter((c) => c.plays.length > 0).length >= 2) return h;
  }
  return null;
}

const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());
test("Ctrl+Z and Command+Z take a play back, with Shift neither does, and UNDO says its word whole", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const hand = await aFight(page);
  test.skip(hand === null, "the game scripts no fight with two cards to play");
  const undo = page.locator('[data-control="undo"]');
  for (const keys of ["Control+z", "Meta+z"]) {
    // A play that can be taken back: the first card's that leaves UNDO live.
    let live = false;
    for (const key of hand!.cards.flatMap((c) => c.plays.map((p) => p.key))) {
      await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      if ((live = await undo.isEnabled())) break;
      await aFight(page);
    }
    test.skip(!live, "no play of the hand can be taken back");
    const played = await revision(page);
    await page.keyboard.press(keys.replace("+z", "+Shift+Z"));
    expect(await revision(page), `${keys} with Shift`).toBe(played);
    await page.keyboard.press(keys);
    await expect.poll(() => revision(page), keys).toBe(played + 1);
    await expect(undo).toBeDisabled();
  }
  await expect(undo).toHaveText("UNDO");
  const box = await undo.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const w = el.querySelector("span")!.getBoundingClientRect();
    return { in: w.left >= r.left && w.right <= r.right && w.top >= r.top && w.bottom <= r.bottom, h: r.height };
  });
  expect(box.in, "the word stands inside the control").toBe(true);
});
