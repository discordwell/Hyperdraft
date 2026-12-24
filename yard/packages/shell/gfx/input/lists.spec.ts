// The shell's list of cards (ui/CardsBeside.tsx) in a real page, by the mouse and by the keys. As asked for every game,
// 2026-12-23: all cards are read at once, words whole at 15 px or more, and pointing at one shows it large in a fixed
// place beside the list, never over the others. A press on a card spends nothing: the button by the large one does.

import { expect, test } from "@playwright/test";
import { LISTED_WORDS } from "../../src/ui/CardList.tsx";
import { CARDS, DOES, LIST, PICK, largeOn, openList, revision, wordsOn } from "./lists-page.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no list");
test.beforeEach(async ({ page }) => test.skip(!(await openList(page)), "the game scripts no page with the shell's list"));

const SIZES = [[1024, 768], [1440, 900], [1728, 934]] as const;

test("every card is read at once, and the one pointed at stands large in one place, over none of the others", async ({ page }) => {
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await page.mouse.move(2, 2);
    const words = await wordsOn(page), where = `${width}x${height}`;
    expect(words.filter((w) => w.px < LISTED_WORDS || w.cut), where).toEqual([]);
    const cards = page.locator(CARDS), at: string[] = [];
    for (let i = 0; i < Math.min(3, await cards.count()); i++) {
      await cards.nth(i).hover();
      const now = await largeOn(page), [large] = now.places, listed = (await cards.nth(i).boundingBox())!;
      expect(large!.title, where).toBe(await cards.nth(i).locator("[data-card]").getAttribute("data-card"));
      expect(large!.at.w * large!.at.h, `${where}: larger than in the list`).toBeGreaterThan(1.2 * listed.width * listed.height);
      expect(now.over, where).toBe(0);
      at.push(JSON.stringify(now.places.map((p) => p.at)));
    }
    expect(new Set(at).size, `${where}: ${at.join(" ")}`).toBe(1);
  }
});

test("a press picks a card and spends nothing, it stays large while the pointer crosses others, and the button does it", async ({ page }) => {
  const was = await revision(page), picks = page.locator(`${LIST} ${PICK}`), does = page.locator(DOES);
  await expect(does).toBeDisabled();
  await picks.nth(1).click();
  const picked = (await largeOn(page)).places;
  await picks.nth(0).hover();
  expect((await largeOn(page)).places).toEqual(picked);
  if (picked.length > 1) expect(picked.map((p) => p.marks > 0), "what is new is marked on tomorrow's card alone").toEqual([false, true]);
  // A second press on the card is no way round the button.
  await picks.nth(1).dblclick();
  expect(await revision(page)).toBe(was);
  await does.click();
  expect(await revision(page)).not.toBe(was);
});

test("the arrows go through the list, Enter picks and hands the keys to the button, Escape puts the card back", async ({ page }) => {
  const was = await revision(page), picks = page.locator(`${LIST} ${PICK}`), does = page.locator(DOES);
  const titles = async () => (await largeOn(page)).places[0]!.title;
  await page.mouse.move(2, 2);
  await picks.first().focus();
  const first = await titles();
  await page.keyboard.press("ArrowRight");
  await expect(picks.nth(1)).toBeFocused();
  expect(await titles()).not.toBe(first);
  await page.keyboard.press("ArrowLeft");
  await expect(picks.first()).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(does).toBeFocused();
  expect(await revision(page)).toBe(was);
  await page.keyboard.press("Escape");
  await expect(does).toBeDisabled();
  await expect(picks.first()).toBeFocused();
  // Held down, the Enter that picked does not go on to the button.
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  expect(await revision(page)).toBe(was);
  await expect(does).toBeFocused();
  await page.keyboard.press("Enter");
  expect(await revision(page)).not.toBe(was);
  // Where the page has another to do, the keys are on a card of the list again and nothing is picked.
  if ((await does.count()) > 0) {
    await expect(does).toBeDisabled();
    expect(await page.evaluate((pick) => document.activeElement?.matches(pick) ?? false, PICK)).toBe(true);
  }
});
