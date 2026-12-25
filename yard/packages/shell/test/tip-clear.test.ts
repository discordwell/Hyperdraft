// A tooltip kept clear of the parts of the page a game names (ui/Tip.tsx `placeTip`, `data-tip-clear`; ask T7-tip-clear:
// at 1024 by 768 the hand's end cards' tooltips stood over the pen's count and the draw pile their own forecast changes).

import { describe, expect, it } from "vitest";
import { placeAmong, placeOff, placeOffered, placeOver, placeTip } from "../src/ui/Tip.tsx";

const ROOM = { w: 1024, h: 768 };

type At = { readonly x: number; readonly y: number };
type Size = { readonly w: number; readonly h: number };
/** How much of some parts a tooltip lies over, the whole of one as 1, and how far it stands from its anchor. */
const hidden = (at: At, tip: Size, parts: readonly (At & Size)[]): number => parts.reduce((n, c) => n + (Math.max(0, Math.min(at.x + tip.w, c.x + c.w) - Math.max(at.x, c.x)) * Math.max(0, Math.min(at.y + tip.h, c.y + c.h) - Math.max(at.y, c.y))) / (c.w * c.h), 0);
const gapTo = (at: At, tip: Size, a: At & Size): number => Math.hypot(Math.max(0, a.x - at.x - tip.w, at.x - a.x - a.w), Math.max(0, a.y - at.y - tip.h, at.y - a.y - a.h));

describe("a tooltip's place", () => {
  // A game may have a card's word explained beside the whole card (`Skin.tips.cardWord`): its foot over the neighbours' names.
  it("stands beside a card for a word on it, on the side towards the page's middle, and covers none of it", () => {
    const words = { w: 268, h: 90 }, left = { x: 160, y: 500, w: 190, h: 220 }, right = { ...left, x: 700 };
    expect(placeOff(left, words, ROOM, 600)).toEqual({ x: 358, y: 510 });
    expect(placeOff(right, words, ROOM, 600)).toEqual({ x: 424, y: 510 });
    // The other side where that one has no room; nowhere where neither has.
    expect(placeOff({ ...left, x: 60, w: 460 }, { ...words, w: 500 }, ROOM, 600)).toBeNull();
    expect(placeOff({ ...left, x: 300, w: 400 }, words, ROOM, 600)).toEqual({ x: 708, y: 510 });
    expect(placeOff({ ...left, x: 280, w: 480 }, { ...words, w: 260 }, ROOM, 600)).toEqual({ x: 12, y: 510 });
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

  // Regression (a player's notes, 2026-12-22): with a card picked up, the tooltip over delve's first two blocks covered the
  // hero's health and forecast. Every place that touches the block covered the plate or the hand, so it stood on the plate.
  describe("over delve's course at 1728 by 934", () => {
    const room = { w: 1728, h: 934 };
    const tip = { w: 300, h: 58 };
    const plate = { x: 87, y: 457, w: 222, h: 68 };
    const block = (i: number) => ({ x: 83 + 122.5 * i, y: 558, w: 116, h: 152 });
    const meets = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

    it("covers neither the plate nor a card of the hand, and stays by its block", () => {
      const hand = [{ x: 120, y: 733, w: 175, h: 190 }, { x: 303, y: 733, w: 175, h: 190 }];
      for (const i of [0, 1, 2]) {
        const at = { ...placeTip(block(i), tip, room, [plate, ...hand]), w: tip.w, h: tip.h };
        for (const c of [plate, ...hand]) expect(meets(at, c)).toBe(false);
        expect(at.x - (block(i).x + block(i).w)).toBeLessThan(160);
      }
    });

    // Regression (a first player, 2026-12-22): the words of a keepsake offered stood on the gold won and half of DIG ON.
    it("of three things offered in a row, the words of each cover nothing else that may be pressed", () => {
      const things = [396, 714, 1032].map((x) => ({ x, y: 232, w: 300, h: 308 }));
      const kept = [{ x: 575, y: 147, w: 777, h: 57 }, { x: 453, y: 565, w: 822, h: 262 }];
      for (const words of [{ w: 247, h: 60 }, { w: 311, h: 203 }, { w: 311, h: 260 }])
        for (const thing of things) {
          const others = [...kept, ...things.filter((t) => t !== thing)];
          const at = { ...placeTip(thing, words, room, others), ...words };
          expect([thing, ...others].filter((c) => meets(at, c)), `${words.h} tall by the thing at ${thing.x}`).toEqual([]);
        }
    });
  });

  // Regression (last-train's first fight, 2026-12-23): stepping past every part kept clear, the words of the lever's handle
  // and of a word on a card of the hand opened in the page's far corner, 1,124 and 383 px from what was pointed at.
  // Since then it hides the least of them it can there (a game's lead, 2026-12-23).
  it("stays by its anchor where no place in the same look is clear, and hides no more of what is kept clear than it must", () => {
    const room = { w: 1728, h: 934 };
    const plates = [{ x: 284, y: 375, w: 239, h: 79 }, { x: 783, y: 633, w: 239, h: 79 }, { x: 1281, y: 633, w: 239, h: 79 }];
    const hand = { x: 364, y: 720, w: 908, h: 208 };
    const kept = [...plates, hand, { x: 1480, y: 716, w: 46, h: 42 }, { x: 989, y: 610, w: 27, h: 27 }, { x: 1480, y: 678, w: 236, h: 248 }];
    const handle = { x: 1480, y: 876, w: 236, h: 50 };
    const word = { x: 739, y: 892, w: 50, h: 19 };
    for (const [anchor, tip] of [[handle, { w: 311, h: 80 }], [word, { w: 311, h: 140 }]] as const) {
      const at = placeTip(anchor, tip, room, kept);
      expect(gapTo(at, tip, anchor)).toBeLessThanOrEqual(220);
      expect(hidden(at, tip, kept)).toBeLessThanOrEqual(hidden(placeTip(anchor, tip, room), tip, kept));
    }
  });
});

// Regression (the Beast's first player, shot 0133, 2026-12-22): with a card held over a thing, its words stood on what the
// card would do to it, on the next thing's numbers and on END TURN.
describe("the tooltip of what a held card is over", () => {
  const room = { w: 1728, h: 934 };
  const words = { w: 312, h: 156 };
  const figures = [747, 1030, 1306].map((x) => ({ x, y: 373, w: 210, h: 226 }));
  const signs = figures.map((f) => ({ x: f.x + 77, y: 335, w: 56, h: 27 }));
  const plates = figures.map((f) => ({ x: f.x - 7, y: 602, w: 230, h: 60 }));
  const end = { x: 1410, y: 700, w: 220, h: 200 };
  const covers = (at: { x: number; y: number }, c: { x: number; y: number; w: number; h: number }) => at.x < c.x + c.w && c.x < at.x + words.w && at.y < c.y + c.h && c.y < at.y + words.h;

  it("stands over the thing's own sign, and covers no number", () => {
    for (const f of figures) {
      const at = placeOver(f, words, room, [...signs, ...plates, end])!;
      expect(at.y + words.h).toBeLessThanOrEqual(335);
      expect(Math.abs(at.x + words.w / 2 - f.x - f.w / 2)).toBeLessThan(1);
      expect([f, ...signs, ...plates, end].filter((c) => covers(at, c))).toEqual([]);
    }
  });
});

// Regression (the Beast's reward, 2026-12-24): the words of a sign on the third of three offered cards lay over its picture
// and over the second card; and as a card that is pointed at grows into the row above it, they lay over that too.
describe("the words of one of several things offered", () => {
  const room = { w: 1728, h: 934 };
  const cards = [404, 716, 1027].map((x) => ({ x, y: 352, w: 297, h: 421 }));
  const row = { x: 404, y: 219, w: 920, h: 126 }, pay = { x: 958, y: 253, w: 366, h: 56 };
  type Box = typeof row;
  const covers = (at: { x: number; y: number }, tip: { w: number; h: number }, c: Box) => at.x < c.x + c.w && c.x < at.x + tip.w && at.y < c.y + c.h && c.y < at.y + tip.h;
  const grown = (c: Box): Box => ({ x: c.x - 6, y: c.y - 17, w: c.w + 12, h: c.h + 17 });

  it("lie on none of them and on nothing over them, above the card they are of or at the row's end", () => {
    for (const tip of [{ w: 331, h: 95 }, { w: 356, h: 163 }])
      for (const [i, card] of cards.entries()) {
        const at = placeOffered(grown(card), tip, room, cards, [[row], [pay]]);
        expect([...cards, grown(card), row].filter((c) => covers(at, tip, c)), `card ${i + 1}`).toEqual([]);
        expect(at.y + tip.h, `card ${i + 1}, not under it`).toBeLessThanOrEqual(card.y + card.h);
        const middle = at.x + tip.w / 2;
        expect(i === 0 ? middle < card.x : i === 2 ? middle > card.x + card.w : Math.abs(middle - card.x - card.w / 2) < 1, `card ${i + 1} at ${at.x}, ${at.y}`).toBe(true);
      }
  });
});

// Regression (played by thumb at 844 by 390, 2026-12-24): the words of a Rest lay over the way to fix a card, and the tap
// that was meant for that one fell on the WIKI in them.
describe("what a finger holds open on a page of choices", () => {
  const room = { w: 844, h: 390 }, tip = { w: 284, h: 118 };
  const [rest, fix, on] = [{ x: 8, y: 30, w: 262, h: 236 }, { x: 304, y: 30, w: 196, h: 236 }, { x: 724, y: 252, w: 122, h: 138 }];
  const covers = (at: At, c: At & Size): boolean => hidden(at, tip, [c]) > 0;

  it("stands on what is held, or beside it, and on none of the others, wherever it would have stood", () => {
    for (const [held, others] of [[rest, [fix, on]], [fix, [rest, on]], [on, [rest, fix]]] as const)
      for (const would of [placeTip(held, tip, room), { x: 280, y: 60 }, { x: 8, y: 8 }]) {
        const at = placeAmong(held, tip, room, [], others, would), says = `held at ${held.x}, it would at ${would.x}, ${would.y}`;
        expect(others.filter((c) => covers(at, c)), says).toEqual([]);
        expect(at.x >= 8 && at.y >= 8 && at.x + tip.w <= room.w - 8 && at.y + tip.h <= room.h - 8, says).toBe(true);
        expect(gapTo(at, tip, held), says).toBeLessThanOrEqual(8);
      }
  });
});
