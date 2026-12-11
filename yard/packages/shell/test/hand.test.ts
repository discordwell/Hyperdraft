// A hand laid in a row (ui/hand.ts; ask T3-hand-fan: a hand of half the deck, up to fifteen cards, at 1024 by 768): whole
// and side by side while it fits, else fanned with every card but the last drawn by its spine, each spine at least
// SPINE_LEAST wide, the cards drawn smaller only when the row is too short for that, and every slot inside the row.

import { describe, expect, it } from "vitest";
import { CARD_LEAST, SPINE_LEAST, handRow } from "../src/ui/hand.ts";

const CARD = { w: 120, h: 170 };
/** The client template's row at 1024 and 1440 wide: the box less the piles' column and END TURN's. */
const ROOMS = [1024 - 150 - 236, 1440 - 150 - 236];

describe("a hand laid in a row", () => {
  it("stands whole and side by side while it fits, with empty wells up to the least", () => {
    const row = handRow(3, ROOMS[0]!, CARD, 10, 5);
    expect(row).toHaveLength(5);
    expect(row.every((s) => !s.spine && s.w === 120 && s.h === 170)).toBe(true);
    for (let i = 1; i < row.length; i++) expect(row[i]!.x).toBeGreaterThanOrEqual(row[i - 1]!.x + 120);
  });

  it("fans fifteen cards: every card but the last by its spine, every spine wide enough, every slot in the row", () => {
    for (const room of ROOMS) {
      const row = handRow(15, room, CARD, 10, 5);
      expect(row).toHaveLength(15);
      expect(row.slice(0, -1).every((s) => s.spine)).toBe(true);
      expect(row.at(-1)!.spine).toBe(false);
      for (let i = 1; i < row.length; i++) expect(row[i]!.x - row[i - 1]!.x, `at ${room}`).toBeGreaterThanOrEqual(SPINE_LEAST - 1);
      expect(row[0]!.x).toBeGreaterThanOrEqual(0);
      expect(row.at(-1)!.x + row.at(-1)!.w).toBeLessThanOrEqual(room);
    }
  });

  it("draws the cards smaller when even their spines would not fit, never a spine under the least while the row holds them", () => {
    const row = handRow(18, ROOMS[0]!, CARD, 10, 5);
    expect(row[0]!.w).toBeLessThan(120);
    expect(row[0]!.h).toBe(Math.round((170 * row[0]!.w) / 120));
    for (let i = 1; i < row.length; i++) expect(row[i]!.x - row[i - 1]!.x).toBeGreaterThanOrEqual(SPINE_LEAST - 1);
    expect(row.at(-1)!.x + row.at(-1)!.w).toBeLessThanOrEqual(ROOMS[0]!);
    // Past what the row holds, the cards stop at the least width and every slot still stands in the row.
    const long = handRow(30, ROOMS[0]!, CARD, 10, 5);
    expect(long[0]!.w).toBe(CARD_LEAST);
    expect(long.at(-1)!.x + long.at(-1)!.w).toBeLessThanOrEqual(ROOMS[0]!);
    expect(long[0]!.x).toBeGreaterThanOrEqual(0);
  });
});
