// A tooltip kept clear of the parts of the page a game names (ui/Tip.tsx `placeTip`, `data-tip-clear`; ask T7-tip-clear:
// at 1024 by 768 the hand's end cards' tooltips stood over the pen's count and the draw pile their own forecast changes).

import { describe, expect, it } from "vitest";
import { drawnAs, faceSizes, placeOver, placeSparing, placeTip } from "../src/ui/Tip.tsx";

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

  // Regression (last-train, 2026-12-21): the words of the fight's second button, at the page's right edge under a foe's
  // plate, stood over the plate, whose number after the turn is what the button changes, or over the button below it.
  it("stands beside its anchor where above covers a part kept clear, before it covers what stands below", () => {
    const plate = { x: 700, y: 480, w: 300, h: 60 };
    const anchor = { x: 860, y: 560, w: 150, h: 50 };
    const at = placeTip(anchor, { w: 260, h: 120 }, ROOM, [plate]);
    expect(at).toEqual({ x: anchor.x - 8 - 260, y: anchor.y });
  });

  // Regression (a player's run of last-train, 2026-12-22): a finger held on HIGHBALL opened its words over the foes'
  // plates, whose health after a highball is what the finger was asking.
  it("stands along the top of a phone's short box where nowhere by its anchor is clear", () => {
    const plates = { x: 340, y: 108, w: 400, h: 96 };
    const hand = { x: 180, y: 216, w: 440, h: 120 };
    const at = placeTip({ x: 640, y: 288, w: 100, h: 44 }, { w: 300, h: 92 }, { w: 750, h: 340 }, [plates, hand]);
    expect(at).toEqual({ x: 442, y: 8 });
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

    it("stands where it did when nothing near its anchor is clear", () => {
      const all = { x: 0, y: 200, w: 1728, h: 734 };
      expect(placeTip(block(0), tip, room, [all])).toEqual(placeTip(block(0), tip, room));
    });
  });
});

describe("the upgrade a held card shows, in a game that sets its size", () => {
  it("is drawn as large as the card stands on the page, whatever the window's scale, and never smaller than it is laid out", () => {
    expect(drawnAs({ w: 168 }, 336, 1)).toBe(2);
    expect(drawnAs({ w: 168 }, 336, 2)).toBe(1);
    expect(drawnAs({ w: 168 }, 120, 1)).toBe(1);
  });
});

// Regression (LN528, "right clicking on a card selection should show upgrades"; 2026-12-22): beside cards offered at 188
// and 152 px, two games' upgrades stood at 120 px and half of them in 11 px words.
describe("the upgrade a held card shows, in a game that leaves its size to the shell", () => {
  it("starts from the card's own size, so the two are read at one size, and grows from there for words that need it", () => {
    expect(faceSizes(false, undefined, 188)[0]).toEqual({ w: 188, h: 263 });
    for (const wide of [0, 90, 120, 152, 188, 208, 400]) {
      const sizes = faceSizes(false, undefined, wide);
      expect(sizes[0].w).toBeGreaterThanOrEqual(Math.min(wide, 216));
      expect(sizes[0].w).toBeGreaterThanOrEqual(120);
      expect(sizes.map((s) => s.w)).toEqual([...new Set(sizes.map((s) => s.w))].sort((a, b) => a - b));
      expect(sizes.at(-1)).toEqual({ w: 216, h: 302 });
    }
  });

  it("leaves a game's own size and a phone's sizes as they are", () => {
    expect(faceSizes(false, { w: 168, h: 234 }, 276)).toEqual([{ w: 168, h: 234 }]);
    expect(faceSizes(true, { w: 168, h: 234 }, 276)).toEqual(faceSizes(true, undefined));
    expect(faceSizes(true, undefined)[0].w).toBe(96);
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

  it("stands against an edge where nothing fits over the thing, and waits where no edge is free", () => {
    const tall = { x: 700, y: 90, w: 300, h: 500 };
    expect(placeOver(tall, words, room, plates)).toEqual({ x: 8, y: 8 });
    expect(placeOver(tall, words, room, [{ x: 0, y: 0, w: 400, h: 600 }, { x: 1300, y: 0, w: 428, h: 600 }])).toBeNull();
  });
});

// Regression (last-train's act map, 2026-12-23): resting on a stop opened its words over one to four of the stops it was
// being compared with, as the tooltip knew of no part it should hide only where it must.
describe("a tooltip among things weighed against each other", () => {
  const room = { w: 1728, h: 934 };
  const tip = { w: 312, h: 140 };
  /** Rows of round stops with their ways between them, 116 apart along the line and 130 across it. */
  const stops = Array.from({ length: 9 }, (_, i) => Array.from({ length: 4 }, (_, j) => ({ x: 420 + 116 * i, y: 330 + 130 * j + (i % 2) * 40, w: 72, h: 72 }))).flat();
  type Box = (typeof stops)[number];
  const hides = (at: { x: number; y: number }, b: Box): number => Math.max(0, Math.min(at.x + tip.w, b.x + b.w) - Math.max(at.x, b.x)) * Math.max(0, Math.min(at.y + tip.h, b.y + b.h) - Math.max(at.y, b.y));
  const away = (at: { x: number; y: number }, b: Box): number => Math.hypot(Math.max(0, b.x - at.x - tip.w, at.x - b.x - b.w), Math.max(0, b.y - at.y - tip.h, at.y - b.y - b.h));

  it("hides less of them than it did, never its own anchor or a part kept clear, and stays by its anchor", () => {
    const clear = [stops[1]!, stops[2]!];
    let [now, was] = [0, 0];
    for (const anchor of stops.slice(3)) {
      const spare = stops.filter((s) => s !== anchor && !clear.includes(s));
      const at = placeSparing(anchor, tip, room, clear, spare)!;
      expect(hides(at, anchor) + clear.reduce((n, c) => n + hides(at, c), 0)).toBe(0);
      expect(away(at, anchor)).toBeLessThanOrEqual(220);
      now += spare.reduce((n, s) => n + hides(at, s), 0);
      const before = placeTip(anchor, tip, room, clear);
      was += spare.reduce((n, s) => n + hides(before, s), 0);
    }
    expect(now).toBeLessThan(was / 2);
  });

  it("stands where any tooltip does on a page that names no part to spare", () => {
    expect(placeSparing(stops[0]!, tip, room, [], [])).toBeNull();
  });
});
