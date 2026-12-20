// A legal action whose control stands behind a click, made by a finger (page.ts `Gesture.behind`; gfx/drive.ts
// `perform`, `backOut`, `pressAgain`; input/behind-proof.ts), at the first phone size held on its side: the hand-made
// shop of input/behind-page.ts, its removal behind REMOVE A CARD (the owner, 2026-12-19, LN539: "should only show your
// deck when you click and should allow you to back out"). The opener tapped, then the card; the way back tapped,
// nothing changed; two taps where the opener was take nothing; a list with no way back, a deck drawn where the opener
// stood, and a way back whose action lands a moment late named. The mouse's, with every break: input/behind.spec.ts.
// Run in the phone run (loops/client.ts `phoneRun`).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { PHONE_GRID } from "../../../../harness/targets.ts";
import type { ShellHooks } from "../../src/page.ts";
import { backOut, perform, pressAgain } from "../drive.ts";
import { proveBehind } from "./behind-proof.ts";
import type { Breaks } from "./behind-page.ts";
import { OPENER, openShop, removal } from "./behind-page.ts";
import { finger } from "./finger.ts";

type Win = { __yard: ShellHooks };

const [W, H] = PHONE_GRID[0];
test.use({ viewport: { width: W, height: H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });

const shop = (page: Page, breaks: Breaks = {}) => openShop(page, breaks);
const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());

test("by a finger: the opener tapped, then the card; the way back tapped changes nothing; two taps where the opener was take nothing", async ({ page, browserName }) => {
  test.setTimeout(180_000);
  const f = await finger(page, browserName);
  const by = { kind: "touch", finger: f } as const;
  await shop(page);
  expect(await backOut(page, "removeCard:2", by)).toMatch(/closed it with nothing changed$/);
  await expect(page.locator(OPENER)).toHaveCount(1);
  expect(await revision(page)).toBe(0);
  expect(await perform(page, "removeCard:2", by)).toBe("click");
  expect(await revision(page)).toBe(1);
  await expect(page.locator(removal(2))).toHaveCount(0);
  // A list in the page, hidden until it opens, by each way a page hides it (the kit verifier, rounds 1 and 2, 2026-12-20).
  for (const hiddenList of ["display", "faded", "folded", "aside"] as const) {
    await shop(page, { hiddenList });
    expect(await proveBehind(page, by), hiddenList).toEqual([expect.stringMatching(/^service \(frame shop\): removeCard:1: .* closed it with nothing changed; removeCard:1: a second press where .* took nothing; opened again, removeCard:1 taken$/)]);
  }
});

test("by a finger: what opens with no way back, a deck drawn where the opener stood, and a way back that acts a moment late, named", async ({ page, browserName }) => {
  test.setTimeout(120_000);
  const f = await finger(page, browserName);
  const by = { kind: "touch", finger: f } as const;
  await shop(page, { noBack: true });
  await expect(backOut(page, "removeCard:1", by)).rejects.toThrow(`removeCard:1: what pressing ${OPENER} opened has no way back`);
  await shop(page, { shifts: true });
  await expect(pressAgain(page, "removeCard:1", by)).rejects.toThrow(/^removeCard:1: a second press where \[data-control="remove-card"\] was pressed, once it had opened .* took an action/);
  await shop(page, { passesUnder: true });
  await expect(pressAgain(page, "removeCard:1", by)).rejects.toThrow(/^removeCard:1: a second press where \[data-control="remove-card"\] was pressed, \d+ ms after it, would meet removeCard:1 "Card 1" while what it opened was coming/);
  await shop(page, { twoOpeners: "shifts" });
  await expect(proveBehind(page, by)).rejects.toThrow(`removeCard:1: a second press where ${OPENER} (the 2nd drawn) was pressed, once it had opened ${removal(1)}, met removeCard:1 "Card 1" and took an action`);
  for (const backActsLate of [true, 1200] as const) {
    await shop(page, { backActsLate });
    await expect(backOut(page, "removeCard:1", by), String(backActsLate)).rejects.toThrow('removeCard:1: its way back [data-control="back"] took an action (the game moved from revision 0 to 1)');
  }
});
