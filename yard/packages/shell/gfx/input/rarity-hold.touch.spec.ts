// A card's rarity on a phone (ui/card/Card.tsx `useCardHold`, rarity.tsx): the shell's rarity corner takes no press of
// its own there (it is the face's to press), so a finger's hold on the face says the rarity under the card's words. On
// the pages that show cards, at 844x390, in both browsers: a hold on a face with the corner, away from any word with
// words of its own, opens the card's words with its rarity in them.
// Regression (shell-mend verify, round 1): on a phone a card's rarity could be read nowhere: the corner had lost its
// words, and a hold on the card opened nothing, or only a word inside it.

import { expect, test } from "@playwright/test";
import type { Point, Win } from "./finger.ts";
import { finger, opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page draws no card");

const PAGES = ["study", "fence", "reward", "shop", "fight", "fight-2"];

test.use({ viewport: { width: 844, height: 390 } });

test("a hold on a face with the rarity corner says its rarity", async ({ page, browserName }) => {
  await opened(page);
  const ids = await page.evaluate((want) => (window as unknown as Win).__yard.frames().map((f) => f.id).filter((id) => want.includes(id)), PAGES);
  test.skip(ids.length === 0, "the game has none of these pages");
  const f = await finger(page, browserName);
  let held = 0;
  const faults: string[] = [];
  for (const id of ids) {
    await page.evaluate((i) => {
      const w = window as unknown as Win;
      const fr = w.__yard.frames().find((x) => x.id === i)!;
      return w.__yard.loadSave(fr.save).then(() => w.__yard.place(fr.tags));
    }, id);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    // A face with the shell's corner, wholly in the window, and a spot on it where the face itself is pressed: no word,
    // control or anchor of its own under the finger.
    const spot = await page.evaluate((): { readonly at: Point; readonly card: string; readonly rarity: string } | null => {
      for (const mark of document.querySelectorAll<HTMLElement>("[data-card] [data-rarity-mark]")) {
        const card = mark.closest<HTMLElement>("[data-card]")!;
        const r = card.getBoundingClientRect();
        if (r.width < 40 || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) continue;
        for (let fy = 0.45; fy <= 0.9; fy += 0.05)
          for (let fx = 0.15; fx <= 0.85; fx += 0.1) {
            const at = { x: r.left + r.width * fx, y: r.top + r.height * fy };
            const el = document.elementFromPoint(at.x, at.y);
            if (el === null || el.closest("[data-card]") !== card) continue;
            if (el.closest("[data-tip], [data-term], [data-keyword]") !== null) continue;
            return { at, card: card.getAttribute("data-card")!, rarity: mark.getAttribute("data-rarity-mark")! };
          }
      }
      return null;
    });
    if (spot === null) continue;
    held++;
    await f.down(spot.at);
    await page.waitForTimeout(650);
    await f.up();
    await page.waitForTimeout(150);
    const said = await page.evaluate(() => document.querySelector("[data-tip-open]")?.textContent ?? null);
    if (said === null || !said.toLowerCase().includes(spot.rarity)) faults.push(`${id}: a hold on ${spot.card} (${spot.rarity}) opened ${said === null ? "nothing" : `"${said.slice(0, 80)}"`}`);
    await page.keyboard.press("Escape");
  }
  test.skip(held === 0, "no face on these pages draws the shell's rarity corner");
  expect(faults).toEqual([]);
});
