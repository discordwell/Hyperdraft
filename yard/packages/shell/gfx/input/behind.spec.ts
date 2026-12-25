// A legal action whose control stands behind a click, as the player's machines make it (gfx/drive.ts, input/behind-proof.ts). The
// owner, 2026-12-19, on a shop's card removal: "should only show your deck when you click and should allow you to back out".
// On a hand-made shop (input/behind-page.ts): a good one is played, and each way a game can break it is named. Every game's own
// pages are proved so by phone-play.touch.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { DESK, backOut, behindNow, pressAgain } from "../drive.ts";
import { controlsMissing, controlsRead } from "../controls.ts";
import { proveBehind } from "./behind-proof.ts";
import type { Fault } from "./behind-page.ts";
import { OPENER, SERVICES, openShop, removal } from "./behind-page.ts";

const missing = async (page: Page) => controlsMissing(await page.evaluate(controlsRead));

test("a removal behind two presses is made by them, can be backed out of at each, and no quick second press takes a card", async ({ page }) => {
  await openShop(page);
  expect(await missing(page), "an opener on the page is as good as the control").toEqual([]);
  expect(await behindNow(page)).toEqual([1, 2, 3].map((u) => ({ key: `removeCard:${u}`, at: removal(u), via: [SERVICES, OPENER], openers: 1 })));
  const [proved, ...more] = await proveBehind(page, DESK);
  expect(more).toEqual([]);
  expect(proved).toMatch(/closed it with nothing changed(.*a second press where .* took nothing){2}; opened again, removeCard:1 taken$/);
});

test("each way a game can break it is named", async ({ page }) => {
  // The kit's verifier, 2026-12-20: a way back whose action landed 450 ms after it closed the list passed, and so did a deck
  // that opened under the pointer, where a double click took out a card nobody chose.
  const SAID: Readonly<Record<Exclude<Fault, "gone">, readonly [by: "back" | "twice", string]>> = {
    noBack: ["back", `what pressing ${OPENER} opened has no way back`],
    backActs: ["back", `its way back [data-control="back"] took an action (the game moved from revision 0 to 1)`],
    again: ["twice", `met control remove-card "REMOVE A CARD" and took an action (the game moved from revision 0 to 1)`],
    under: ["twice", `met removeCard:1 "Card 1" and took an action (the game moved from revision 0 to 1)`],
  };
  for (const [fault, [by, said]] of Object.entries(SAID)) {
    await openShop(page, fault as Fault);
    await expect(by === "back" ? backOut(page, "removeCard:1") : pressAgain(page, "removeCard:1", DESK, 0, 1), fault).rejects.toThrow(said);
  }
  await openShop(page, "gone");
  await page.locator(SERVICES).click();
  expect(await missing(page)).toContainEqual(expect.stringContaining("removeCard:1 is legal and neither its control"));
});
