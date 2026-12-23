// A legal action whose control stands behind a click, made by the mouse (page.ts `Gesture`'s `via`; gfx/drive.ts
// `perform`, `backOut`, `pressAgain`; the play specs' proof, input/behind-proof.ts; the frames pass's read,
// gfx/controls.ts). The owner, 2026-12-19 (LN539), on a shop's card removal: "should only show your deck when you click
// and should allow you to back out". Before, every legal action's control had to be on the page drawn now, so a game
// that obeyed failed its frames and its runs (delve's phone run, at its shop: "removeCard:4 is legal and its control
// [data-action-key="removeCard:4"] is not on the service page"). On a hand-made shop (input/behind-page.ts): the opener
// pressed, then the removal; the way back holds nothing changed; a second press where the opener was takes nothing; and
// each way a game can break it fails, named, never by a hang. A removal two and three presses away (input/behind-page.ts
// `chainPage`): pressed through from where the way starts, each part backed out of by its own way back (a drawer's one
// BACK kept across its parts counts where each press of it is a step back; a sheet's screens each over the last, each
// BACK in one spot, the one a player can press; a BACK the press drew, in a spot of its own, may close more than its
// part, from any frame), each element of each control of the way backed out of and pressed twice. The same by a finger: input/phone-behind.touch.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { DESK, backOut, behindNow, perform, pressAgain } from "../drive.ts";
import { controlsMissing, controlsRead, wayKind } from "../controls.ts";
import { proveBehind } from "./behind-proof.ts";
import type { Breaks, ChainBreaks } from "./behind-page.ts";
import { CARDS, OPENER, SERVICES, UPGRADER, openChain, openShop, removal } from "./behind-page.ts";

type Win = { __yard: ShellHooks };

const shop = (page: Page, breaks: Breaks = {}) => openShop(page, breaks);
const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());
const here = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.here());
const missing = async (page: Page) => controlsMissing(await page.evaluate(controlsRead));
const BACK = '[data-control="back"]';
/** A string as a regular expression that matches it alone. */
const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("a removal behind its opener is made by pressing the opener, then the card", async ({ page }) => {
  await shop(page);
  await expect(page.locator(removal(2))).toHaveCount(0);
  expect(await perform(page, "removeCard:2")).toBe("click");
  expect(await revision(page)).toBe(1);
  expect(await here(page)).toBe(JSON.stringify({ deck: [1, 3], gold: 50, upgraded: null }));
});

test("the way back closes what the opener opened and changes nothing; opened again, the card is removed", async ({ page }) => {
  await shop(page);
  expect(await behindNow(page)).toEqual([1, 2, 3].map((u) => ({ key: `removeCard:${u}`, at: removal(u), via: [OPENER], openers: 1 })));
  expect(await backOut(page, "removeCard:3")).toBe(`removeCard:3: ${OPENER} opened ${removal(3)}, and ${BACK} closed it with nothing changed`);
  await expect(page.locator(OPENER)).toHaveCount(1);
  expect(await revision(page)).toBe(0);
  await perform(page, "removeCard:3");
  expect(await revision(page)).toBe(1);
});

test("an opener that turns into the way back is one, and a second press on it closes what it opened", async ({ page }) => {
  await shop(page, { toggle: true });
  expect(await backOut(page, "removeCard:2")).toBe(`removeCard:2: ${OPENER} opened ${removal(2)}, and ${BACK} closed it with nothing changed`);
  expect(await pressAgain(page, "removeCard:2")).toMatch(/^removeCard:2: a second press where \[data-control="remove-card"\] was pressed met (control back "BACK"|no control \(a div\)) and took nothing$/);
  await perform(page, "removeCard:2");
  expect(await revision(page)).toBe(1);
});

test("the frames pass counts a control behind a drawn opener as on the page, and names one with neither", async ({ page }) => {
  await shop(page);
  expect(await missing(page)).toEqual([]);
  await shop(page, { noOpener: true });
  expect(await missing(page)).toEqual([1, 2, 3].map((u) => `removeCard:${u} is legal and neither its control ${removal(u)} nor ${OPENER}, which opens it, is drawn on the service page (in it, with a box, and not hidden)`));
});

// The kit verifier, round 1, 2026-12-20: a page whose deck list is in the page, hidden until REMOVE A CARD is pressed,
// is a good page; the drive read the hidden removals as on the page, so it never opened the list, backOut said "is on
// the page already", the proof skipped the page, and perform died on Playwright's own timeout. Round 2, 2026-12-20: the
// mend read a list hidden by display none as shut, and one faded out, folded to no height or moved far off the side as
// open, with the same faults.
test("a list in the page, hidden until its opener is pressed, is behind the click: proved, backed out of, and taken", async ({ page }) => {
  test.setTimeout(120_000);
  for (const hiddenList of ["display", "faded", "folded", "aside"] as const) {
    await shop(page, { hiddenList });
    expect(await missing(page), hiddenList).toEqual([]);
    expect((await behindNow(page)).map((b) => b.key), hiddenList).toEqual(["removeCard:1", "removeCard:2", "removeCard:3"]);
    expect(await backOut(page, "removeCard:2"), hiddenList).toBe(`removeCard:2: ${OPENER} opened ${removal(2)}, and ${BACK} closed it with nothing changed`);
    await perform(page, "removeCard:2");
    expect(await revision(page), hiddenList).toBe(1);
    await shop(page, { hiddenList });
    expect(await proveBehind(page, DESK), hiddenList).toEqual([expect.stringMatching(/^service \(frame shop\): removeCard:1: .* closed it with nothing changed; removeCard:1: a second press where .* took nothing; opened again, removeCard:1 taken$/)]);
  }
});

test("the play specs' proof: each opener backed out of, pressed twice, and taken, once per page kind", async ({ page }) => {
  test.setTimeout(150_000);
  await shop(page);
  expect(await proveBehind(page, DESK)).toEqual([
    `service (frame shop): removeCard:1: ${OPENER} opened ${removal(1)}, and ${BACK} closed it with nothing changed; removeCard:1: a second press where ${OPENER} was pressed met no control (a div) and took nothing; opened again, removeCard:1 taken`,
  ]);
  // Two openers on one page, each with its own list and way back: each proved.
  await shop(page, { second: "good" });
  const proved = await proveBehind(page, DESK);
  expect(proved).toHaveLength(2);
  expect(proved[1]).toMatch(new RegExp(`^service \\(frame shop\\): upgradeCard:1: \\[data-control="upgrade-card"\\] opened \\[data-action-key="upgradeCard:1"\\]`));
  // Two elements of one opener: each backed out of, and each pressed twice.
  await shop(page, { twoOpeners: "good" });
  expect(await proveBehind(page, DESK)).toEqual([
    `service (frame shop): removeCard:1: ${OPENER} opened ${removal(1)}, and ${BACK} closed it with nothing changed; removeCard:1: ${OPENER} (the 2nd drawn) opened ${removal(1)}, and ${BACK} closed it with nothing changed; removeCard:1: a second press where ${OPENER} was pressed met control back "BACK" and took nothing; removeCard:1: a second press where ${OPENER} (the 2nd drawn) was pressed met no control (a span) and took nothing; opened again, removeCard:1 taken`,
  ]);
});

test.describe("each way a game breaks it fails, named", () => {
  test("an opener that names nothing on the page, or one in it but hidden", async ({ page }) => {
    for (const breaks of [{ noOpener: true }, { openerHidden: "display" }, { openerHidden: "faded" }] as const) {
      await shop(page, breaks);
      const named = `removeCard:1 is legal and neither its control ${removal(1)} nor ${OPENER}, which opens it, is drawn on the service page (in it, with a box, and not hidden)`;
      expect(await missing(page), JSON.stringify(breaks)).toContain(named);
      await expect(perform(page, "removeCard:1"), JSON.stringify(breaks)).rejects.toThrow(named);
      await expect(backOut(page, "removeCard:1"), JSON.stringify(breaks)).rejects.toThrow(named);
    }
  });

  test("an opener whose control never comes", async ({ page }) => {
    test.setTimeout(60_000);
    await shop(page, { bringsNothing: true });
    await expect(perform(page, "removeCard:1")).rejects.toThrow(`removeCard:1: pressing ${OPENER} did not bring its control ${removal(1)} in 20 s`);
  });

  // The kit verifier, round 2, 2026-12-20: an opener whose action landed 1200 ms after its click, through a plain timer
  // with nothing seen to change, passed: the drive read the game 300 ms after the page was still.
  test("an opener that takes an action, as it opens or a moment after", async ({ page }) => {
    for (const breaks of [{ openerActs: true }, { openerActsLate: true }, { openerActsLate: 1200 }] as const) {
      await shop(page, breaks);
      await expect(perform(page, "removeCard:1"), JSON.stringify(breaks)).rejects.toThrow(`removeCard:1: pressing ${OPENER} took an action (the game moved from revision 0 to 1)`);
    }
  });

  test("what opens with no way back, and a way back that was on the page before it opened", async ({ page }) => {
    for (const breaks of [{ noBack: true }, { oldBack: true }]) {
      await shop(page, breaks);
      await expect(backOut(page, "removeCard:1"), JSON.stringify(breaks)).rejects.toThrow(`removeCard:1: what pressing ${OPENER} opened has no way back: mark the control that closes it ${BACK}`);
    }
  });

  // The kit verifier, round 1, 2026-12-20: a way back whose action landed a frame after it closed the list (the shell's
  // `act` waits for the page to be still, then a frame) passed backOut, which read the game the moment the list closed.
  // Round 2, 2026-12-20: one that landed 450 or 1200 ms after the click passed it too.
  test("a way back that takes an action, as it closes or a moment after", async ({ page }) => {
    for (const breaks of [{ backActs: true }, { backActsLate: true }, { backActsLate: 450 }, { backActsLate: 1200 }] as const) {
      await shop(page, breaks);
      await expect(backOut(page, "removeCard:1"), JSON.stringify(breaks)).rejects.toThrow(`removeCard:1: its way back ${BACK} took an action (the game moved from revision 0 to 1)`);
    }
  });

  test("a way back that closes nothing", async ({ page }) => {
    test.setTimeout(60_000);
    await shop(page, { backStays: true });
    await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: pressing its way back ${BACK} did not close what ${OPENER} opened: its control ${removal(1)} is still on the page after 20 s`);
  });

  test("a way back asked of an action that stands behind no click, or whose control is open already", async ({ page }) => {
    await shop(page);
    await expect(backOut(page, "leave")).rejects.toThrow("leave: its gesture names no control that opens it");
    await page.locator(OPENER).click();
    await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: its control ${removal(1)} is on the page already`);
  });

  // The kit verifier, round 1, 2026-12-20: nothing pressed the opener's place again once it had opened. On the bench's
  // shop, opening moved the deck under REMOVE A CARD, and a double click took out a card no one chose; an opener that
  // stayed drawn and spent gold when pressed again passed every step of the proof.
  test("a second press where the opener was, once open, that takes an action: an opener that stays and acts, a deck drawn where the opener stood", async ({ page }) => {
    await shop(page, { openerStays: true });
    await expect(pressAgain(page, "removeCard:1")).rejects.toThrow(`removeCard:1: a second press where ${OPENER} was pressed, once it had opened ${removal(1)}, met control remove-card "REMOVE A CARD" and took an action (the game moved from revision 0 to 1)`);
    await shop(page, { openerStays: true });
    await expect(proveBehind(page, DESK)).rejects.toThrow(/a second press where \[data-control="remove-card"\] was pressed, once it had opened .* took an action/);
    await shop(page, { shifts: true });
    await expect(pressAgain(page, "removeCard:1")).rejects.toThrow(/^removeCard:1: a second press where \[data-control="remove-card"\] was pressed, once it had opened \[data-action-key="removeCard:1"\], met removeCard:\d "Card \d" and took an action \(the game moved from revision 0 to 1\)/);
  });

  // The kit verifier, round 2, 2026-12-20: the second press came only once the page was still, so a deck that passed
  // under the opener's place while it opened (where a double click's second press lands) passed; and the proof pressed
  // twice only where the first element an opener names was, so a deck drawn where the second stood passed.
  test("a second press while the list opens, or where a second opener was, that takes an action", async ({ page }) => {
    test.setTimeout(120_000);
    await shop(page, { passesUnder: true });
    await expect(pressAgain(page, "removeCard:1")).rejects.toThrow(/^removeCard:1: a second press where \[data-control="remove-card"\] was pressed, \d+ ms after it, would meet removeCard:1 "Card 1" while what it opened was coming, and take it/);
    await shop(page, { passesUnder: true });
    await expect(proveBehind(page, DESK)).rejects.toThrow(/would meet removeCard:1 "Card 1" while what it opened was coming/);
    await shop(page, { twoOpeners: "shifts" });
    await expect(proveBehind(page, DESK)).rejects.toThrow(`removeCard:1: a second press where ${OPENER} (the 2nd drawn) was pressed, once it had opened ${removal(1)}, met removeCard:1 "Card 1" and took an action (the game moved from revision 0 to 1)`);
  });

  // The kit verifier, round 1, 2026-12-20: the proof took only the first action behind a click on a page kind, so a
  // second opener whose list had no way back, or whose way back spent gold, passed it.
  test("a second opener on the page whose list has no way back, or whose way back takes an action", async ({ page }) => {
    test.setTimeout(120_000);
    await shop(page, { second: "noBack" });
    await expect(proveBehind(page, DESK)).rejects.toThrow(`upgradeCard:1: what pressing ${UPGRADER} opened has no way back`);
    await shop(page, { second: "backActs" });
    await expect(proveBehind(page, DESK)).rejects.toThrow(`upgradeCard:1: its way back ${BACK} took an action (the game moved from revision 0 to 1)`);
  });

  // The kit verifier, round 1, 2026-12-20: a second REMOVE A CARD drawn after the real one, that opens nothing, passed:
  // the drive pressed only the first an opener names.
  test("a second opener drawn that opens nothing, after the real one or before it", async ({ page }) => {
    test.setTimeout(120_000);
    for (const deadOpener of ["after", "before"] as const) {
      await shop(page, { deadOpener });
      await expect(proveBehind(page, DESK), deadOpener).rejects.toThrow(`removeCard:1: pressing ${OPENER} (the ${deadOpener === "after" ? "2nd" : "1st"} of 2 drawn) did not bring its control ${removal(1)} in 20 s`);
    }
  });
});

// A removal two or three presses away (page.ts `WAY_BACK`'s rules for a `via` of more than one control): SERVICES,
// (CARDS,) then REMOVE A CARD, each turning into its own way back where it stands (input/behind-page.ts `chainPage`).
test.describe("a removal more than one press away", () => {
  const chain = (page: Page, breaks: ChainBreaks = {}) => openChain(page, breaks);
  const wayOf = (n: 2 | 3) => (n === 3 ? [SERVICES, CARDS, OPENER] : [SERVICES, OPENER]);
  /** backOut's line for a good way: each part opened and backed out of by its own way back, in turn. */
  const backedOut = (key: string, way: readonly string[], at: string) => `${key}: ${way.map((c, i) => `${c} opened ${way[i + 1] ?? at}, and ${BACK} closed it with nothing changed`).join("; ")}`;

  test("is pressed through from its first control, each part backed out of by its own way back, and taken", async ({ page }) => {
    test.setTimeout(240_000);
    for (const n of [2, 3] as const) {
      await chain(page, { chain: n });
      expect(await missing(page), String(n)).toEqual([]);
      expect(await behindNow(page), String(n)).toEqual([1, 2, 3].map((u) => ({ key: `removeCard:${u}`, at: removal(u), via: wayOf(n), openers: 1 })));
      expect(await backOut(page, "removeCard:2"), String(n)).toBe(backedOut("removeCard:2", wayOf(n), removal(2)));
      expect(await revision(page), String(n)).toBe(0);
      expect(await perform(page, "removeCard:2"), String(n)).toBe("click");
      expect(await revision(page), String(n)).toBe(1);
      expect(await here(page), String(n)).toBe(JSON.stringify({ deck: [1, 3], gold: 50 }));
    }
  });

  test("a second press where each control of the way was pressed meets its way back and takes nothing", async ({ page }) => {
    test.setTimeout(120_000);
    for (const depth of [0, 1, 2]) {
      await chain(page, { chain: 3 });
      expect(await pressAgain(page, "removeCard:1", DESK, 0, depth), String(depth)).toBe(`removeCard:1: a second press where ${wayOf(3)[depth]} was pressed met control back "BACK" and took nothing`);
    }
    await chain(page, { chain: 3 });
    await expect(pressAgain(page, "removeCard:1", DESK, 0, 3)).rejects.toThrow("removeCard:1: the way to its control has 3 controls to press, and no 4th");
  });

  // A page drawn with the first part of the way open (its frame): SERVICES has turned into BACK, so the way starts at
  // REMOVE A CARD, as a player goes on from there.
  test("a page with the first part open goes on from the next control: its frame passes, and the removal is taken from there", async ({ page }) => {
    test.setTimeout(60_000);
    await chain(page);
    await page.evaluate(() => (window as unknown as Win).__yard.loadSave({ open: 1 }));
    await expect(page.locator(SERVICES)).toHaveCount(0);
    expect(await missing(page)).toEqual([]);
    expect(await behindNow(page)).toEqual([1, 2, 3].map((u) => ({ key: `removeCard:${u}`, at: removal(u), via: [OPENER], openers: 1 })));
    expect(await backOut(page, "removeCard:3")).toBe(backedOut("removeCard:3", [OPENER], removal(3)));
    await perform(page, "removeCard:3");
    expect(await revision(page)).toBe(1);
  });

  test("the play specs' proof: each way, from each frame's way in, backed out of, pressed twice at each control, and taken", async ({ page }) => {
    test.setTimeout(300_000);
    await chain(page, { chain: 3 });
    expect(await proveBehind(page, DESK)).toEqual([
      expect.stringMatching(new RegExp(`^service \\(frame shop\\): ${esc(backedOut("removeCard:1", wayOf(3), removal(1)))}(; removeCard:1: a second press where \\[data-control="(services|cards|remove-card)"\\] was pressed met control back "BACK" and took nothing){3}; opened again, removeCard:1 taken$`)),
      expect.stringMatching(new RegExp(`^service \\(frame shop-open\\): ${esc(backedOut("removeCard:1", [CARDS, OPENER], removal(1)))}(; removeCard:1: a second press where .* took nothing){2}; opened again, removeCard:1 taken$`)),
    ]);
  });

  test("a deck whose way back closes the whole way at once is backed out of", async ({ page }) => {
    test.setTimeout(60_000);
    await chain(page, { backAll: true });
    expect(await backOut(page, "removeCard:1")).toBe(backedOut("removeCard:1", wayOf(2), removal(1)));
    await expect(page.locator(SERVICES)).toHaveCount(1);
  });

  // The kit verifier of harness-via, round 1, 2026-12-20: a drawer that shows one part at a time under one BACK, kept
  // across the parts as React keeps a component's header, each press of it a step back, failed the proof ("what pressing
  // [data-control="cards"] opened has no way back"): a part's own way back was told by element alone, so the BACK the
  // part under it drew, kept, was never this part's, though a player steps back by it a part at a time.
  test("a drawer of one part at a time under one BACK kept across the parts, a step back at each press: backed out of a part at a time, and proved", async ({ page }) => {
    test.setTimeout(300_000);
    await chain(page, { chain: 3, drawer: "steps" });
    expect(await missing(page)).toEqual([]);
    expect(await backOut(page, "removeCard:2")).toBe(backedOut("removeCard:2", wayOf(3), removal(2)));
    expect(await revision(page)).toBe(0);
    await chain(page, { chain: 3, drawer: "steps" });
    expect(await proveBehind(page, DESK)).toEqual([
      expect.stringMatching(new RegExp(`^service \\(frame shop\\): ${esc(backedOut("removeCard:1", wayOf(3), removal(1)))}(; removeCard:1: a second press where .* took nothing){3}; opened again, removeCard:1 taken$`)),
      expect.stringMatching(new RegExp(`^service \\(frame shop-open\\): ${esc(backedOut("removeCard:1", [CARDS, OPENER], removal(1)))}(; removeCard:1: a second press where .* took nothing){2}; opened again, removeCard:1 taken$`)),
    ]);
  });

  // 2026-12-22, `ui/TakeOut.tsx`, the page a card is taken out on: a press on a card of the opened deck picks it and opens
  // nothing, and the deck's one BACK leaves the whole page, as the owner asked; every game with it failed the proof
  // ("what pressing [data-control="pick-out:1"] opened has no way back").
  test("a control that is only picked, and stays marked so, in a drawer whose one BACK shuts it whole: backed out of, and proved", async ({ page }) => {
    test.setTimeout(300_000);
    await chain(page, { drawer: "picks" });
    expect(await backOut(page, "removeCard:1")).toBe(backedOut("removeCard:1", wayOf(2), removal(1)));
    expect(await revision(page)).toBe(0);
    await chain(page, { drawer: "picks" });
    expect(await proveBehind(page, DESK)).toEqual([
      expect.stringMatching(new RegExp(`^service \\(frame shop\\): ${esc(backedOut("removeCard:1", wayOf(2), removal(1)))}(; removeCard:1: a second press where .* took nothing){2}; opened again, removeCard:1 taken$`)),
      expect.stringMatching(new RegExp(`^service \\(frame shop-open\\): ${esc(backedOut("removeCard:1", [OPENER], removal(1)))}; removeCard:1: a second press where .* took nothing; opened again, removeCard:1 taken$`)),
    ]);
  });

  // The Beast's removal, 2026-12-22: each of its 17 cards was proved as a way of its own, past the spec's five minutes.
  test("the ways through each card of an opened deck are one way, and two openers are two", () => {
    expect(wayKind([OPENER, '[data-control="pick-out:12"]'])).toBe(wayKind([OPENER, '[data-control="pick-out:3"]']));
    expect(wayKind([OPENER, '[data-control="pick-out:12"]'])).not.toBe(wayKind([OPENER, '[data-control="pick-up:12"]']));
    expect(wayKind([OPENER])).not.toBe(wayKind([CARDS]));
  });

  // The kit verifier of harness-via, round 1, 2026-12-20: on a page that makes its elements anew at each draw, a part's
  // own way back was taken to be the BACK of the part under it, made anew: a good page failed ("did not close what
  // [data-control="cards"] opened") and a part with no way back passed.
  test("a page that makes its elements anew at each draw is judged as one that keeps them", async ({ page }) => {
    test.setTimeout(300_000);
    await chain(page, { chain: 3, recreate: true });
    expect(await proveBehind(page, DESK)).toEqual([
      expect.stringMatching(new RegExp(`^service \\(frame shop\\): ${esc(backedOut("removeCard:1", wayOf(3), removal(1)))}; .*; opened again, removeCard:1 taken$`)),
      expect.stringMatching(new RegExp(`^service \\(frame shop-open\\): ${esc(backedOut("removeCard:1", [CARDS, OPENER], removal(1)))}; .*; opened again, removeCard:1 taken$`)),
    ]);
    await chain(page, { chain: 3, drawer: "steps", recreate: true });
    expect(await backOut(page, "removeCard:2")).toBe(backedOut("removeCard:2", wayOf(3), removal(2)));
    // Made anew and moved: the BACK under 3 px lower once the next part is open (the kit verifier of harness-via, round 2).
    await chain(page, { chain: 3, recreate: true, shiftsBack: 3 });
    expect(await backOut(page, "removeCard:2")).toBe(backedOut("removeCard:2", wayOf(3), removal(2)));
  });

  // The kit verifier of harness-via, round 2, 2026-12-21: a sheet that pushes each screen over the last, each with its
  // own BACK in the same spot, the screens under left drawn and covered, failed the proof ("the way back,
  // [data-control="back"] is drawn where no point of it can be pressed"): the top screen's BACK stood where the one under
  // it stood, so the one under, kept and covered, was taken for the way back and pressed.
  test("a sheet of screens, each over the last with its own BACK in one spot, the ones under drawn and covered: backed out of a screen at a time, and proved", async ({ page }) => {
    test.setTimeout(420_000);
    for (const n of [2, 3] as const) {
      await chain(page, { chain: n, stack: "keep" });
      expect(await missing(page), String(n)).toEqual([]);
      expect(await backOut(page, "removeCard:2"), String(n)).toBe(backedOut("removeCard:2", wayOf(n), removal(2)));
      expect(await revision(page), String(n)).toBe(0);
    }
    await chain(page, { chain: 3, stack: "hide" });
    expect(await backOut(page, "removeCard:2")).toBe(backedOut("removeCard:2", wayOf(3), removal(2)));
    await chain(page, { chain: 3, stack: "keep" });
    expect(await proveBehind(page, DESK)).toEqual([
      expect.stringMatching(new RegExp(`^service \\(frame shop\\): ${esc(backedOut("removeCard:1", wayOf(3), removal(1)))}(; removeCard:1: a second press where .* took nothing){3}; opened again, removeCard:1 taken$`)),
      expect.stringMatching(new RegExp(`^service \\(frame shop-open\\): ${esc(backedOut("removeCard:1", [CARDS, OPENER], removal(1)))}(; removeCard:1: a second press where .* took nothing){2}; opened again, removeCard:1 taken$`)),
    ]);
    expect(await revision(page)).toBe(0);
  });

  // The kit verifier of harness-via, round 3, 2026-12-21: a sheet that puts each screen in place of the last, each
  // screen's BACK in a spot of its own, each BACK shutting the sheet, failed the proof ("the way back of what was open
  // under it, closed more than that"): the top screen's own BACK, drawn by the press, was taken for the BACK of the
  // screen it took the place of, made anew and moved, and held to a step back. From a frame with a part of the way open,
  // a BACK the press drew that closed past where the way started waited 20 s ("is not drawn on the page again").
  test("a sheet that puts each screen in place of the last, each BACK in a spot of its own and shutting the sheet: backed out of, from each frame, and proved", async ({ page }) => {
    test.setTimeout(420_000);
    const apart: ChainBreaks = { chain: 3, stack: "hide", apart: true, shutsSheet: true };
    await chain(page, apart);
    expect(await backOut(page, "removeCard:2")).toBe(backedOut("removeCard:2", wayOf(3), removal(2)));
    expect(await revision(page)).toBe(0);
    await chain(page, apart);
    await page.evaluate(() => (window as unknown as Win).__yard.loadSave({ open: 1 }));
    expect(await backOut(page, "removeCard:2")).toBe(backedOut("removeCard:2", [CARDS, OPENER], removal(2)));
    // Shut past where the way started, and opened again to there.
    await expect(page.locator(CARDS)).toHaveCount(1);
    await chain(page, apart);
    expect(await proveBehind(page, DESK)).toEqual([
      expect.stringMatching(new RegExp(`^service \\(frame shop\\): ${esc(backedOut("removeCard:1", wayOf(3), removal(1)))}(; removeCard:1: a second press where .* took nothing){3}; opened again, removeCard:1 taken$`)),
      expect.stringMatching(new RegExp(`^service \\(frame shop-open\\): ${esc(backedOut("removeCard:1", [CARDS, OPENER], removal(1)))}(; removeCard:1: a second press where .* took nothing){2}; opened again, removeCard:1 taken$`)),
    ]);
  });

  // The kit verifier of harness-via, round 3, 2026-12-21: from a frame with a part of the way open, a way back the press
  // drew that closes the whole way waited 20 s and was named as closing nothing, though the same from the frame with
  // nothing open passed.
  test("from a frame with a part of the way open, a deck whose way back closes the whole way at once is backed out of, and the way opened again to where it started", async ({ page }) => {
    test.setTimeout(120_000);
    await chain(page, { backAll: true });
    await page.evaluate(() => (window as unknown as Win).__yard.loadSave({ open: 1 }));
    expect(await backOut(page, "removeCard:1")).toBe(backedOut("removeCard:1", [OPENER], removal(1)));
    await expect(page.locator(OPENER)).toHaveCount(1);
    await expect(page.locator(SERVICES)).toHaveCount(0);
    expect(await revision(page)).toBe(0);
  });

  test.describe("each way a game breaks it fails, named", () => {
    test("a part of the way that opens with no way back, first or in the middle", async ({ page }) => {
      test.setTimeout(180_000);
      await chain(page, { noBackAt: 0 });
      await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: what pressing ${SERVICES} opened has no way back: mark the control that closes it ${BACK}`);
      await chain(page, { chain: 3, noBackAt: 1 });
      await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back: mark the control that closes it ${BACK}`);
      await chain(page, { chain: 3, noBackAt: 1 });
      await expect(proveBehind(page, DESK)).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back`);
    });

    // The kit verifier of harness-via, round 1, 2026-12-20: with every element made anew at each draw, the BACK of the
    // part under a part with none, made anew, was taken for its own, and the part passed.
    test("a part with no way back of its own: with the elements made anew, and in a drawer whose one BACK shuts it whole", async ({ page }) => {
      test.setTimeout(180_000);
      await chain(page, { chain: 3, noBackAt: 1, recreate: true });
      await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back: mark the control that closes it ${BACK}`);
      await chain(page, { chain: 3, drawer: "shuts" });
      await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back: mark the control that closes it ${BACK}`);
    });

    // The kit verifier of harness-via, round 2, 2026-12-21: a screen with no BACK over one with its BACK drawn and covered
    // was named as a way back no point of which can be pressed.
    test("a screen of a sheet with no BACK, over a screen whose BACK is drawn and covered", async ({ page }) => {
      test.setTimeout(120_000);
      await chain(page, { chain: 3, stack: "keep", noBackAt: 1 });
      await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back: mark the control that closes it ${BACK} (the harness holds a game to that control; a press outside what opened is not enough)`);
    });

    // The kit verifier of harness-via, round 2, 2026-12-21: on a game whose frames start no way part-way, a part with no
    // way back of its own passed where the BACK under it was made anew and moved 3 px, and where a second CARDS opened
    // it: past the way in, the proof backed out only through the first element a control names.
    test("a part with no way back of its own, the BACK under it made anew and moved, or opened by a second of its control", async ({ page }) => {
      test.setTimeout(300_000);
      const more = `; ${BACK}, the way back of what was open under it, closed more than that: ${CARDS} is not drawn on the page again)`;
      // Moved a little (its box still meets the one it stood in), or far on a page made anew (round 3's mend keeps both).
      for (const shiftsBack of [3, 60]) {
        await chain(page, { chain: 3, noBackAt: 1, recreate: true, shiftsBack, oneFrame: true });
        await expect(proveBehind(page, DESK), String(shiftsBack)).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back: mark the control that closes it ${BACK} (the harness holds a game to that control; a press outside what opened is not enough${more}`);
      }
      await chain(page, { chain: 3, dupNoBackAt: 1, oneFrame: true });
      await expect(proveBehind(page, DESK)).rejects.toThrow(`removeCard:1: what pressing ${CARDS} (the 2nd drawn) opened has no way back: mark the control that closes it ${BACK} (the harness holds a game to that control; a press outside what opened is not enough${more}`);
    });

    // The kit verifier of harness-via, round 2, 2026-12-21: from a frame with a part of the way open, a drawer's one BACK
    // that shuts it whole waited 20 s and was named as closing nothing ("[data-control="cards"] is not drawn on the page
    // again"), not as closing more than its part.
    test("from a frame with a part of the way open, a drawer's one BACK that shuts it whole", async ({ page }) => {
      test.setTimeout(120_000);
      await chain(page, { chain: 3, drawer: "shuts" });
      await page.evaluate(() => (window as unknown as Win).__yard.loadSave({ open: 1 }));
      await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: what pressing ${CARDS} opened has no way back: mark the control that closes it ${BACK} (the harness holds a game to that control; a press outside what opened is not enough; ${BACK}, the way back of what was open under it, closed more than that: ${CARDS} is not drawn on the page again)`);
    });

    // The kit verifier of harness-via, round 1, 2026-12-20: past the way in, the proof pressed only the first element a
    // control of the way names, so a second CARDS that opens nothing passed on a game whose frames start no way part-way.
    test("a second of a later control of the way drawn that opens nothing", async ({ page }) => {
      test.setTimeout(180_000);
      await chain(page, { chain: 3, deadDupAt: 1, oneFrame: true });
      await expect(proveBehind(page, DESK)).rejects.toThrow(`removeCard:1: pressing ${CARDS} (the 2nd of 2 drawn) did not bring ${OPENER}, the next on the way to its control ${removal(1)}, in 20 s`);
    });

    test("a second control of the way that takes an action when pressed twice", async ({ page }) => {
      test.setTimeout(180_000);
      await chain(page, { actsTwiceAt: 1 });
      expect(await backOut(page, "removeCard:1")).toBe(backedOut("removeCard:1", wayOf(2), removal(1)));
      await chain(page, { actsTwiceAt: 1 });
      expect(await pressAgain(page, "removeCard:1")).toBe(`removeCard:1: a second press where ${SERVICES} was pressed met control back "BACK" and took nothing`);
      await chain(page, { actsTwiceAt: 1 });
      await expect(pressAgain(page, "removeCard:1", DESK, 0, 1)).rejects.toThrow(`removeCard:1: a second press where ${OPENER} was pressed, once it had opened ${removal(1)}, met control remove-card "REMOVE A CARD" and took an action (the game moved from revision 0 to 1)`);
      await chain(page, { actsTwiceAt: 1 });
      await expect(proveBehind(page, DESK)).rejects.toThrow(`removeCard:1: a second press where ${OPENER} was pressed, once it had opened ${removal(1)}, met control remove-card "REMOVE A CARD" and took an action`);
    });

    test("a first control in the page but folded away, with nothing past it drawn", async ({ page }) => {
      await chain(page, { foldedFirst: true });
      const named = `removeCard:1 is legal and neither its control ${removal(1)} nor any of ${SERVICES}, then ${OPENER}, which open the way to it, is drawn on the service page (in it, with a box, and not hidden)`;
      expect(await missing(page)).toContain(named);
      expect(await behindNow(page)).toEqual([]);
      await expect(perform(page, "removeCard:1")).rejects.toThrow(named);
      await expect(backOut(page, "removeCard:1")).rejects.toThrow(named);
    });
  });
});

