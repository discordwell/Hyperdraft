// A hand laid in a row (ui/hand.ts; ask T3-hand-fan: a hand of half the deck, up to fifteen cards, at 1024 by 768): whole
// and side by side while it fits, else fanned with every card but the last drawn by its spine, each spine at least
// SPINE_LEAST wide, the cards drawn smaller only when the row is too short for that, and every slot inside the row.

import { describe, expect, it } from "vitest";
import { CARD_LEAST, NAME_IN_SIGHT, SPINE_LEAST, WHOLE_LEAST, handRow, roomyRow } from "../src/ui/hand.ts";

const CARD = { w: 120, h: 170 };
/** The client template's row at 1024 and 1440 wide: the box less the piles' column and END TURN's. */
const ROOMS = [1024 - 150 - 236, 1440 - 150 - 236];

describe("a hand laid in a row", () => {
  it("stands whole and side by side while it fits, with empty slots up to the least", () => {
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

// Regression (asks T7-fan-names and T7-names-width, 2026-12-11): at 1024 by 768 the third game's hand of six fanned with
// 98 px of each card in sight and drew five as spines with no name, and a hand of seven 82 px apart showed only glyphs;
// the second game laid its hand of ten side by side at 80 px instead. The shell's row now does what both did.
describe("a hand too wide for its cards' size", () => {
  it("stands side by side smaller, down to the least that reads, before it fans", () => {
    const row = handRow(6, ROOMS[0]!, CARD, 10, 5);
    expect(row.every((s) => !s.spine && s.w < 120 && s.w >= WHOLE_LEAST)).toBe(true);
    for (let i = 1; i < row.length; i++) expect(row[i]!.x).toBeGreaterThanOrEqual(row[i - 1]!.x + row[i - 1]!.w);
    expect(row[0]!.x).toBeGreaterThanOrEqual(0);
    expect(row.at(-1)!.x + row.at(-1)!.w).toBeLessThanOrEqual(ROOMS[0]!);
    // Bottoms on one line.
    expect(new Set(row.map((s) => s.y + s.h))).toEqual(new Set([170]));
  });

  it("fans past that, a game's count of cards laid whole stopping it sooner", () => {
    expect(handRow(9, ROOMS[0]!, CARD, 10, 5).some((s) => s.spine)).toBe(true);
    expect(handRow(7, ROOMS[0]!, CARD, 10, 5).some((s) => s.spine)).toBe(false);
    expect(handRow(7, ROOMS[0]!, CARD, 10, 5, { wholeMost: 6 }).some((s) => s.spine)).toBe(true);
    expect(handRow(7, ROOMS[0]!, CARD, 10, 5, { wholeLeast: 100 }).some((s) => s.spine)).toBe(true);
  });

  it("says how much of each card is in sight: a spine its step, a card laid whole its width", () => {
    const fan = handRow(8, ROOMS[0]!, CARD, 10, 5);
    for (const [i, s] of fan.entries()) expect(s.inSight).toBe(s.spine ? Math.round(fan[i + 1]!.x - s.x) : s.w);
    // At 1024 a hand of eight leaves a name's room of each spine in sight; a hand of fifteen leaves none.
    expect(fan.slice(0, -1).every((s) => s.inSight >= NAME_IN_SIGHT - 1)).toBe(true);
    expect(handRow(15, ROOMS[0]!, CARD, 10, 5).slice(0, -1).every((s) => s.inSight < NAME_IN_SIGHT)).toBe(true);
  });
});

// Regression (a hand of five at 1728 by 934, 2026-12-22): it stood 124 px wide in a row 1330 px wide, its words at 11 px.
describe("a hand in a row with room to spare", () => {
  const MOST = { w: 160, h: 186 };
  const row = (n: number, room = 1279) => roomyRow(n, room, CARD, MOST, 10, 5);
  it("draws every card as wide as stands the whole hand side by side, up to the most", () => {
    for (const n of [1, 5, 7]) expect(row(n).every((s) => s.w === 160 && s.h === 186 && !s.spine), `${n}`).toBe(true);
    expect(row(8).every((s) => s.w === 151 && s.h === 186 && !s.spine)).toBe(true);
    for (const n of [5, 7, 8, 9]) for (const [i, s] of row(n).entries()) if (i > 0) expect(s.x - row(n)[i - 1]!.x).toBeGreaterThanOrEqual(s.w);
  });
  it("lays a longer hand as it was, and every card of every hand on one foot", () => {
    for (const n of [10, 15]) expect(row(n).map(({ y: _, ...s }) => s)).toEqual(handRow(n, 1279, CARD, 10, 5).map(({ y: _, ...s }) => s));
    for (const n of [1, 7, 9, 10, 15]) expect(new Set(row(n).map((s) => s.y + s.h)), `${n}`).toEqual(new Set([186]));
  });
});
