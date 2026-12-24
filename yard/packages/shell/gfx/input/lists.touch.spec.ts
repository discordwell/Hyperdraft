// The shell's list of cards (ui/CardsBeside.tsx) under a finger, on a phone held landscape and on a tablet: a tap shows a
// card large and spends nothing, and the button by it does the deed. On a phone each card is a line, its words whole.

import { expect, test } from "@playwright/test";
import { LISTED_WORDS } from "../../src/ui/CardList.tsx";
import { CARDS, DOES, LIST, PICK, largeOn, openList, revision, wordsOn } from "./lists-page.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no list");

for (const [width, height] of [[712, 300], [844, 390], [1024, 768]] as const)
  test(`a tap shows a card large and spends nothing (${width}x${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    test.skip(!(await openList(page)), "the game scripts no page with the shell's list");
    const words = await wordsOn(page);
    expect(words.filter((w) => w.px < LISTED_WORDS || w.cut)).toEqual([]);
    const was = await revision(page), picks = page.locator(`${LIST} ${PICK}`), at: string[] = [];
    for (const i of [0, 1]) {
      await picks.nth(i).tap();
      const now = await largeOn(page);
      expect(now.places.every((p) => p.title !== null)).toBe(true);
      expect(now.over).toBe(0);
      for (const { at: a } of now.places) expect([a.x >= 0, a.y >= 0, a.x + a.w <= width, a.y + a.h <= height], `the large card stands whole: ${JSON.stringify(a)}`).toEqual([true, true, true, true]);
      at.push(JSON.stringify(now.places.map((p) => p.at)));
    }
    expect(new Set(at).size).toBe(1);
    await picks.nth(1).tap();
    expect(await revision(page), "nor does a second tap").toBe(was);
    // The large card goes on to its explanation, and its page from there; shut again, the pick stands.
    await page.locator('[data-beside="now"] .card-window').first().tap();
    await expect(page.locator("[data-explain]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-explain]")).toHaveCount(0);
    expect((await largeOn(page)).places.every((p) => p.title !== null)).toBe(true);
    await page.locator(DOES).tap();
    expect(await revision(page)).not.toBe(was);
    expect(await page.locator(CARDS).count()).toBeGreaterThan(0);
  });
