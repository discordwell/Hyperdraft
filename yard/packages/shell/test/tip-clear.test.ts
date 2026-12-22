// A tooltip kept clear of the parts of the page a game names (ui/Tip.tsx `placeTip`, `data-tip-clear`; ask T7-tip-clear:
// at 1024 by 768 the hand's end cards' tooltips stood over the pen's count and the draw pile their own forecast changes).

import { describe, expect, it } from "vitest";
import { placeTip } from "../src/ui/Tip.tsx";

const ROOM = { w: 1024, h: 768 };
const TIP = { w: 240, h: 60 };

describe("a tooltip's place", () => {
  it("stands above its anchor, centred, where nothing is kept clear", () => {
    expect(placeTip({ x: 500, y: 600, w: 100, h: 140 }, TIP, ROOM)).toEqual({ x: 430, y: 532 });
  });

  it("stands beside its anchor where that is asked and a side has room, and above it where none has", () => {
    expect(placeTip({ x: 300, y: 300, w: 100, h: 140 }, TIP, ROOM, [], true)).toEqual({ x: 408, y: 340 });
    expect(placeTip({ x: 100, y: 300, w: 800, h: 140 }, TIP, ROOM, [], true)).toEqual({ x: 380, y: 232 });
  });

  it("leans away from a part kept clear, and covers none of it", () => {
    const count = { x: 400, y: 520, w: 120, h: 40 };
    const at = placeTip({ x: 500, y: 600, w: 100, h: 140 }, TIP, ROOM, [count]);
    const covers = at.x < count.x + count.w && count.x < at.x + TIP.w && at.y < count.y + count.h && count.y < at.y + TIP.h;
    expect(covers).toBe(false);
    expect(at).not.toEqual({ x: 430, y: 532 });
  });

  // Regression (the Beast's first player, shot 0100, 2026-12-22): the plates' row over the hand was kept clear, the box ends
  // under the hand, and the tooltip that says how to play a card stood on that card's words.
  it("stands over what is kept clear rather than on its own anchor or on the cards beside it", () => {
    const room = { w: 1728, h: 934 };
    const tip = { w: 310, h: 98 };
    const plates = [115, 452, 788, 1110, 1433].map((x) => ({ x, y: 603, w: 230, h: 60 }));
    const cards = [290, 475, 660, 845, 1030].map((x) => ({ x, y: 693, w: 169, h: 202 }));
    for (const card of cards) {
      const at = placeTip(card, tip, room, plates);
      for (const c of [...cards, ...plates]) expect(at.x < c.x + c.w && c.x < at.x + tip.w && at.y < c.y + c.h && c.y < at.y + tip.h, `the card at ${card.x}, over ${JSON.stringify(c)}`).toBe(false);
    }
  });
});
