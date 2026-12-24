import { expect, it } from "vitest";
import type { CardSymbol, CardUid } from "@yard/core";
import { struckOn, summed } from "../../src/encounter/waste.ts";

// Regression (a first player's evening, 2026-12-24): after a long turn a ticket for each card stood under the slot in
// three rows, and the edge of the case file cut the third.
it("says once with a number what every card that has Both still gives, and strikes what is lost of it", () => {
  const cards = ([["boot"], ["boot", "key"], ["wild"], ["boot"], []] as CardSymbol[][]).map((symbols, i) => ({ uid: i as unknown as CardUid, symbols }));
  const lost = struckOn({ symbols: ["boot"], wilds: 1 }, cards, []);
  expect(summed(cards, lost.on)).toEqual([
    { symbol: "boot", n: 2, lost: false },
    { symbol: "key", n: 1, lost: false },
    { symbol: "wild", n: 1, lost: true },
    { symbol: "boot", n: 1, lost: true },
  ]);
});
