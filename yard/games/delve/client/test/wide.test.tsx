// The pages of a window wider than the design's 1440 px (game.ts `GameClient.fillsWindow`), by their rectangles and not by a
// picture. Regression (the owner's window, 1728 by 934, 2026-12-22): the game stood 1494 px wide in the middle of it, and a
// hand of five was read by hovering each card. From yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/wide.test.tsx

import { describe, expect, it } from "vitest";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { DesignBox } from "../../../../packages/shell/src/layout/screens.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { laidBox } from "../course.tsx";
import client from "../index.tsx";
import { readsAt } from "../skin.tsx";
import { HAND_LAID, cellAt, fightLayout, handCardOf, handFull, handSlots } from "../table.tsx";

const boxAt = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the hand in a wide window", () => {
  const box = boxAt(1728, 934);
  const { w, h } = box.size;

  for (const names of [false, true])
    it(`stands nine blocks of cards at their largest side by side, and fourteen whole, clear of the course, Names ${names ? "on" : "off"}`, () => {
      const l = fightLayout(box, [1, 2, 3], 2, 8, 8, {}, 0, 3, names);
      const large = handCardOf(w, h);
      expect(large.w).toBeGreaterThanOrEqual(150);
      const parts: Rect[] = [...Array.from({ length: 8 }, (_, at) => cellAt(l.course, at)), l.work, l.beside, ...l.figures.map((f) => f.plate), l.piles.draw, l.piles.discard, l.piles.exhausted, l.undo];
      for (let n = 1; n <= 14; n++) {
        const slots = handSlots(l, Array<number>(n).fill(1)).map((r) => ({ ...r, x: r.x + l.hand.x, y: r.y + l.hand.y }));
        for (const [i, s] of slots.entries()) {
          expect(s.x >= l.hand.x && s.x + s.w <= l.hand.x + l.hand.w && s.y + s.h <= h, `card ${i + 1} of ${n} inside its row`).toBe(true);
          if (i > 0) expect(meet(slots[i - 1]!, s), `cards ${i} and ${i + 1} of ${n}`).toBe(false);
          expect(parts.filter((r) => meet(r, s)), `card ${i + 1} of ${n} over a part of the page`).toEqual([]);
          if (n <= 9) expect({ w: s.w, h: s.h }).toEqual(large);
          // Its words are laid out at its own size, never at a wider card's and scaled down.
          if (s.w >= HAND_LAID[1].w) expect(handFull(s)).toEqual({ w: s.w, h: s.h });
        }
      }
    });

  // As asked, 2026-12-23: a card as wide as the blocks it takes, in one row.
  it("gives a card the room of as many cards of one block as it takes blocks", () => {
    const l = fightLayout(box, [1], 0, 8);
    for (const rest of [3, 4, 9])
      for (const k of [2, 3]) {
        const [wide, ...ones] = handSlots(l, [k, ...Array<number>(rest).fill(1)]);
        expect(Math.abs(wide!.w - (ones[k - 1]!.x + ones[k - 1]!.w - ones[0]!.x)), `${k} beside ${rest}`).toBeLessThanOrEqual(2);
      }
  });

  it("draws its words no smaller than 16 px of the window", () => {
    const card = handCardOf(w, h);
    expect(readsAt(card.w, card.h).words * box.scale).toBeGreaterThanOrEqual(16);
  });

  // The hand's cards grew and the course's blocks did not: a laid card, laid out at a hand card's width and scaled to its
  // block, drew its words at two thirds of their size.
  it("leaves a card laid on the course its words' size", () => {
    const l = fightLayout(box, [1, 2, 3], 2, 8, 8, {}, 0, 3, false);
    expect(laidBox(cellAt(l.course, 0)).k).toBeGreaterThanOrEqual(0.9);
  });

  it("keeps every card at its size of before up to 1440 px wide", () => {
    expect([boxAt(1024, 768), boxAt(1440, 900)].map((b) => handCardOf(b.size.w, b.size.h))).toEqual([{ w: 96, h: 134 }, { w: 112, h: 157 }]);
  });
});
