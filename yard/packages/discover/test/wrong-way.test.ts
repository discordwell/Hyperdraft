// The mode table's "used the wrong way" list (DESIGN.md 4.1: a gate at zero; Q4a): a card whose best use is clear while
// the pilot mostly takes another. The tag's leaf played the Grit card for 5 damage where its text on being spent was
// what it was worth (BRIEF 5.10, 5.11); this is the list a pilot like that lands on.

import { describe, expect, it } from "vitest";
import { estimate, wrongWay, wrongWayLine } from "../src/index.ts";
import type { Est, ModeRow } from "../src/index.ts";

const big: Est = estimate([8, 7, 9, 8, 6, 9]);
const small: Est = estimate([2, 1, 3, 2, 1, 2]);
const open: Est = estimate([-6, 7, -5, 8, -7, 6]);

const row = (card: string, o: Partial<ModeRow>): ModeRow => ({ card, play: small, spent: null, marks: small, played: 0.5, spentShare: 0.5, ...o });

describe("used the wrong way", () => {
  it("lists a card worth most for its text on being spent that the pilot mostly plays", () => {
    const rows = [row("grit_card", { spent: big, played: 0.7, spentShare: 0.2 })];
    expect(wrongWay(rows)).toEqual([{ card: "grit_card", best: "spent text", est: big, taken: "play", share: 0.7, bestShare: 0.2 }]);
  });

  it("lists a card worth most played that the pilot mostly spends", () => {
    expect(wrongWay([row("hit", { play: big, marks: small, played: 0.1, spentShare: 0.8 })]).map((w) => w.card)).toEqual(["hit"]);
  });

  it("leaves out a card the pilot uses its best way", () => {
    expect(wrongWay([row("grit_card", { spent: big, played: 0.2, spentShare: 0.7 })])).toEqual([]);
  });

  it("leaves out a card whose best use is not clear of its others", () => {
    expect(wrongWay([row("close", { play: small, marks: estimate([2, 2, 3, 2, 1, 2]), played: 0.1, spentShare: 0.9 })])).toEqual([]);
    expect(wrongWay([row("unsure", { spent: open, play: small, played: 0.9, spentShare: 0.1 })])).toEqual([]);
  });
});

describe("the lab report's line under a mode table", () => {
  it("names each card used the wrong way, and says none when the list is empty", () => {
    expect(wrongWayLine([row("grit_card", { spent: big, played: 0.7, spentShare: 0.2 })])).toBe("Used the wrong way: grit_card (best spent text +7.8 [6.6, 9.1]; the pilot plays it 70% of draws against 20%).");
    expect(wrongWayLine([row("grit_card", { spent: big, played: 0.2, spentShare: 0.7 })])).toBe("Used the wrong way: none.");
  });
});
