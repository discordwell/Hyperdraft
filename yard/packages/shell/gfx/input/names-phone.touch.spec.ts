// Every card name on a phone stands whole at 11 px or more (ui/card/name.ts `phoneNameSteps`, Card.tsx's fit): on the
// pages that offer and show cards (the study, the fence, the reward; a game's shop pages where it has them), at the four
// phone sizes, in both browsers, no name is wider or taller than its box and none is drawn under 11 px.
// Regression (shell-mend, 2026-12-20; the bench's `screen.phone-fits`, beast-phone's second player): an upgraded
// "Scaffold Brace" on a 96 px face printed "BRACI" on the study page at every phone size.
// Regression (shell-mend verify, round 1): beside a game's cost badge as wide as half a narrow shop face (a beast's
// Loud mark), "Final Round" and "Cut to Black" were cut at 11 px, tightened, in Chromium. The same pages again with
// every cost drawn that wide.

import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page draws no card");

const PAGES = ["study", "fence", "reward", "shop", "shop-act2"];

/** Every card name on the page now that is cut or under 11 px, said with the page's id. */
const cutNames = (id: string): string[] =>
  [...document.querySelectorAll<HTMLElement>("[data-card-name]")]
    .filter((n) => n.getClientRects().length > 0 && getComputedStyle(n).visibility !== "hidden")
    .flatMap((n) => {
      const px = Number.parseFloat(getComputedStyle(n).fontSize);
      const cut = n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1;
      return cut || px < 11 ? [`${id}: ${n.closest("[data-card]")?.getAttribute("data-card")} at ${px} px, ${n.scrollWidth}x${n.scrollHeight} in ${n.clientWidth}x${n.clientHeight}`] : [];
    });

/** A cost as wide as a game's own cost badge, on every face (a game's skin may draw one; the shell's disc is 22 px). */
const WIDE_COST = ".card-cost { width: 40px !important; flex: none !important; }";

for (const size of [
  { width: 712, height: 320 },
  { width: 750, height: 340 },
  { width: 800, height: 360 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
]) {
  test.describe(`at ${size.width}x${size.height}`, () => {
    test.use({ viewport: size });
    test("every card name stands whole, at 11 px or more", async ({ page }) => {
      await opened(page);
      const ids = await page.evaluate((want) => (window as unknown as Win).__yard.frames().map((f) => f.id).filter((id) => want.includes(id)), PAGES);
      test.skip(ids.length === 0, "the game has none of these pages");
      const faults: string[] = [];
      for (const id of ids) {
        await page.evaluate((i) => {
          const w = window as unknown as Win;
          const fr = w.__yard.frames().find((x) => x.id === i)!;
          return w.__yard.loadSave(fr.save).then(() => w.__yard.place(fr.tags));
        }, id);
        await page.evaluate(() => (window as unknown as Win).__yard.settled());
        faults.push(...(await page.evaluate(cutNames, id)));
      }
      expect(faults).toEqual([]);
    });

    test("beside a cost as wide as a game's badge, every card name stands whole, at 11 px or more", async ({ page }) => {
      await opened(page);
      await page.addStyleTag({ content: WIDE_COST });
      const ids = await page.evaluate((want) => (window as unknown as Win).__yard.frames().map((f) => f.id).filter((id) => want.includes(id)), PAGES);
      test.skip(ids.length === 0, "the game has none of these pages");
      const faults: string[] = [];
      let costs = 0;
      for (const id of ids) {
        await page.evaluate((i) => {
          const w = window as unknown as Win;
          const fr = w.__yard.frames().find((x) => x.id === i)!;
          return w.__yard.loadSave(fr.save).then(() => w.__yard.place(fr.tags));
        }, id);
        await page.evaluate(() => (window as unknown as Win).__yard.settled());
        costs += await page.evaluate(() => [...document.querySelectorAll(".card-cost")].filter((c) => c.getBoundingClientRect().width >= 39).length);
        faults.push(...(await page.evaluate(cutNames, id)));
      }
      test.skip(costs === 0, "no face on these pages draws the shell's cost");
      expect(faults).toEqual([]);
    });
  });
}
