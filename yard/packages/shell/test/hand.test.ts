// A hand laid in a row (ui/hand.ts; ask T3-hand-fan: a hand of half the deck, up to fifteen cards, at 1024 by 768): whole
// and side by side while it fits, else fanned with every card but the last drawn by its spine, each spine at least
// SPINE_LEAST wide, the cards drawn smaller only when the row is too short for that, and every slot inside the row.

import { describe, expect, it } from "vitest";
import { SPINE_LEAST, handRow } from "../src/ui/hand.ts";

const CARD = { w: 120, h: 170 };
/** The client template's row at 1024 and 1440 wide: the box less the piles' column and END TURN's. */
const ROOMS = [1024 - 150 - 236, 1440 - 150 - 236];

describe("a hand laid in a row", () => {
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
});
