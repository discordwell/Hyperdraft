// The pages of a window wider than the design's 1440 px (game.ts `GameClient.fillsWindow`), by their rectangles and not by a
// picture. Regression (the owner's window, 1728 by 934, 2026-12-22): the game stood 1494 px wide in the middle of it, and a
// hand of five was read by hovering each card. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/wide.test.tsx

import { describe, expect, it } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/layout/screens.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import client from "../index.tsx";
import type { FightLayout } from "../table.tsx";
import { HAND_WORDS, SLOT, layoutFrom, loudBesideTitle, slotOf } from "../table.tsx";

const boxAt = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
/** The fight's page under the game's own bar and its window's frame, three things in the room. */
const fightAt = (box: DesignBox): FightLayout => {
  const { w, h } = box.size;
  return layoutFrom({ box, framed: { bar: 56, window: { x: 10, y: 66, w: w - 20, h: h - 76 } }, roster: [1, 2, 3], sizes: new Map(), stands: new Map(), fallen: [] });
};

describe("the hand in a wide window", () => {
  const box = boxAt(1728, 934);
  const l = fightAt(box);

  it("stands five to seven cards at their largest side by side, and more whole, inside its row", () => {
    const large = slotOf(box.size);
    expect(large.w).toBeGreaterThanOrEqual(160);
    for (let n = 1; n <= 10; n++) {
      const slots = l.slots(n);
      for (const [i, s] of slots.entries()) {
        expect(s.spine, `card ${i + 1} of ${n}`).toBe(false);
        expect([s.x >= 0, s.x + s.w <= l.hand.w + 0.5, s.h <= l.hand.h], `card ${i + 1} of ${n} inside the row`).toEqual([true, true, true]);
        if (i > 0) expect(s.x, `card ${i + 1} of ${n} clear of the one before it`).toBeGreaterThanOrEqual(slots[i - 1]!.x + slots[i - 1]!.w);
        if (n <= 7) expect({ w: s.w, h: s.h }).toEqual({ w: large.w, h: large.h });
      }
    }
  });

  it("stands under the lines and inside the window's frame, the buttons beside it", () => {
    const line = Math.max(...[...l.lines.values()].map((r) => r.y + r.h));
    expect(l.hand.y).toBeGreaterThanOrEqual(line);
    expect(l.hand.y + l.hand.h).toBeLessThanOrEqual(box.size.h - 10);
    expect(l.hand.x + l.hand.w).toBeLessThanOrEqual(l.ends.x);
    expect(l.ends.x + l.ends.w).toBeLessThanOrEqual(box.size.w - 10);
  });

  it("draws its words no smaller than 14 px of the window", () => {
    expect(HAND_WORDS * box.scale).toBeGreaterThanOrEqual(14);
  });

  it("keeps every card at its size of before up to 1440 px wide", () => {
    for (const [w, h] of [[1024, 768], [1280, 800], [1440, 900]] as const) expect(slotOf(boxAt(w, h).size), `${w}x${h}`).toEqual(SLOT);
  });

  // At 1728 by 934 the Loud chip beside "Everybody Back In" and "Megaphone" stepped their names to 12 px over words of 14.
  it("takes the Loud chip off a title that would go under its words' size beside it", () => {
    const { w } = slotOf(box.size);
    expect([loudBesideTitle("Bump", w), loudBesideTitle("Jump Scare", w)]).toEqual([true, true]);
    expect([loudBesideTitle("Megaphone", w), loudBesideTitle("Everybody Back In", w)]).toEqual([false, false]);
  });
});
