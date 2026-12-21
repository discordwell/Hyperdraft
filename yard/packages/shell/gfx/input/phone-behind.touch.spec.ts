// A legal action whose control stands behind a click, made by a finger (page.ts `Gesture`'s `via`; gfx/drive.ts
// `perform`, `backOut`, `pressAgain`; input/behind-proof.ts), at the first phone size held on its side: the hand-made
// shop of input/behind-page.ts, its removal behind REMOVE A CARD (the owner, 2026-12-19, LN539: "should only show your
// deck when you click and should allow you to back out"). The opener tapped, then the card; the way back tapped,
// nothing changed; two taps where the opener was take nothing; a list with no way back, a deck drawn where the opener
// stood, and a way back whose action lands a moment late named; a removal two and three presses away tapped through,
// each part backed out of by its own way back (in a drawer, its one BACK a step back at each tap), each control tapped
// twice (a sheet of screens each over the last, the ones under covered, a screen at a time; a sheet that puts each
// screen in place of the last, each BACK in a spot of its own and shutting the sheet). The mouse's, with every
// break: input/behind.spec.ts.
// Run in the phone run (loops/client.ts `phoneRun`).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { PHONE_GRID } from "../../../../harness/targets.ts";
import type { ShellHooks } from "../../src/page.ts";
import { backOut, perform, pressAgain } from "../drive.ts";
import { proveBehind } from "./behind-proof.ts";
import type { Breaks } from "./behind-page.ts";
import { CARDS, OPENER, SERVICES, openChain, openShop, removal } from "./behind-page.ts";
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

// A removal two or three presses away (input/behind-page.ts `chainPage`; page.ts `WAY_BACK`'s rules).
test("by a finger: a removal two and three taps away, tapped through, each part backed out of by its own way back, each control tapped twice", async ({ page, browserName }) => {
  test.setTimeout(420_000);
  const f = await finger(page, browserName);
  const by = { kind: "touch", finger: f } as const;
  const BACK = '[data-control="back"]';
  await openChain(page);
  expect(await backOut(page, "removeCard:2", by)).toBe(`removeCard:2: ${SERVICES} opened ${OPENER}, and ${BACK} closed it with nothing changed; ${OPENER} opened ${removal(2)}, and ${BACK} closed it with nothing changed`);
  expect(await perform(page, "removeCard:2", by)).toBe("click");
  expect(await revision(page)).toBe(1);
  await openChain(page, { chain: 3 });
  expect(await proveBehind(page, by)).toEqual([
    expect.stringMatching(/^service \(frame shop\): removeCard:1: (.* closed it with nothing changed; ){2}.* closed it with nothing changed(; removeCard:1: a second press where .* met control back "BACK" and took nothing){3}; opened again, removeCard:1 taken$/),
    expect.stringMatching(/^service \(frame shop-open\): removeCard:1: \[data-control="cards"\] opened .*; opened again, removeCard:1 taken$/),
  ]);
});

// The kit verifier of harness-via, round 1, 2026-12-20: a drawer of one part at a time under one BACK, kept across the
// parts, a step back at each tap, failed ("has no way back"), and with every element made anew at each draw a part with
// no way back of its own passed.
test("by a finger: a drawer under one BACK kept across its parts, a step back at each tap, backed out of; a part with no way back of its own, its elements made anew, named", async ({ page, browserName }) => {
  test.setTimeout(240_000);
  const f = await finger(page, browserName);
  const by = { kind: "touch", finger: f } as const;
  const BACK = '[data-control="back"]';
  await openChain(page, { chain: 3, drawer: "steps" });
  expect(await backOut(page, "removeCard:2", by)).toBe(`removeCard:2: ${SERVICES} opened ${CARDS}, and ${BACK} closed it with nothing changed; ${CARDS} opened ${OPENER}, and ${BACK} closed it with nothing changed; ${OPENER} opened ${removal(2)}, and ${BACK} closed it with nothing changed`);
  expect(await perform(page, "removeCard:2", by)).toBe("click");
  expect(await revision(page)).toBe(1);
  await openChain(page, { chain: 3, noBackAt: 1, recreate: true });
  await expect(backOut(page, "removeCard:1", by)).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back: mark the control that closes it ${BACK}`);
});

// The kit verifier of harness-via, round 2, 2026-12-21: a sheet of screens each over the last, each with its BACK in one
// spot, the ones under left drawn and covered, failed ("the way back ... is drawn where no point of it can be pressed"),
// and a second CARDS that opens a part with no way back passed on a game whose frames start no way part-way.
test("by a finger: a sheet of screens each over the last, the ones under covered, backed out of a screen at a time; a screen with no BACK, and a part with none opened by a second CARDS, named", async ({ page, browserName }) => {
  test.setTimeout(300_000);
  const f = await finger(page, browserName);
  const by = { kind: "touch", finger: f } as const;
  const BACK = '[data-control="back"]';
  await openChain(page, { chain: 3, stack: "keep" });
  expect(await backOut(page, "removeCard:2", by)).toBe(`removeCard:2: ${SERVICES} opened ${CARDS}, and ${BACK} closed it with nothing changed; ${CARDS} opened ${OPENER}, and ${BACK} closed it with nothing changed; ${OPENER} opened ${removal(2)}, and ${BACK} closed it with nothing changed`);
  expect(await perform(page, "removeCard:2", by)).toBe("click");
  expect(await revision(page)).toBe(1);
  await openChain(page, { chain: 3, stack: "keep", noBackAt: 1 });
  await expect(backOut(page, "removeCard:1", by)).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back: mark the control that closes it ${BACK} (the harness holds a game to that control; a press outside what opened is not enough)`);
  await openChain(page, { chain: 3, dupNoBackAt: 1, oneFrame: true });
  await expect(proveBehind(page, by)).rejects.toThrow(`removeCard:1: what pressing ${CARDS} (the 2nd drawn) opened has no way back`);
});

test("by a finger: a part of the way with no way back, and a second control of the way that acts when tapped twice, named", async ({ page, browserName }) => {
  test.setTimeout(180_000);
  const f = await finger(page, browserName);
  const by = { kind: "touch", finger: f } as const;
  await openChain(page, { chain: 3, noBackAt: 1 });
  await expect(backOut(page, "removeCard:1", by)).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back`);
  await openChain(page, { actsTwiceAt: 1 });
  await expect(pressAgain(page, "removeCard:1", by, 0, 1)).rejects.toThrow(`removeCard:1: a second press where ${OPENER} was pressed, once it had opened ${removal(1)}, met control remove-card "REMOVE A CARD" and took an action`);
  await openChain(page, { foldedFirst: true });
  await expect(perform(page, "removeCard:1", by)).rejects.toThrow(`removeCard:1 is legal and neither its control ${removal(1)} nor any of ${SERVICES}, then ${OPENER}, which open the way to it, is drawn`);
});

// The kit verifier of harness-via, round 3, 2026-12-21: a sheet that puts each screen in place of the last, each BACK in
// a spot of its own and shutting the sheet, failed ("closed more than that"): the top screen's own BACK was taken for
// the one under it, moved. From a frame with a part of the way open, such a BACK waited 20 s.
test("by a finger: a sheet that puts each screen in place of the last, each BACK in a spot of its own and shutting the sheet, proved from each frame", async ({ page, browserName }) => {
  test.setTimeout(300_000);
  const f = await finger(page, browserName);
  const by = { kind: "touch", finger: f } as const;
  await openChain(page, { chain: 3, stack: "hide", apart: true, shutsSheet: true });
  expect(await proveBehind(page, by)).toEqual([
    expect.stringMatching(/^service \(frame shop\): removeCard:1: (.* closed it with nothing changed; ){2}.* closed it with nothing changed(; removeCard:1: a second press where .* took nothing){3}; opened again, removeCard:1 taken$/),
    expect.stringMatching(/^service \(frame shop-open\): removeCard:1: (.* closed it with nothing changed; ).* closed it with nothing changed(; removeCard:1: a second press where .* took nothing){2}; opened again, removeCard:1 taken$/),
  ]);
});
