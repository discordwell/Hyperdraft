// A tooltip kept clear of the parts of the page a game names (ui/Tip.tsx `placeTip`, `data-tip-clear`; ask T7-tip-clear:
// at 1024 by 768 the hand's end cards' tooltips stood over the pen's count and the draw pile their own forecast changes).

import { describe, expect, it } from "vitest";
import { drawnAs, faceSizes, placeAmong, placeAt, placeLevel, placeOff, placeOffered, placeOn, placeOver, placeSparing, placeTip, staysAt } from "../src/ui/Tip.tsx";

const ROOM = { w: 1024, h: 768 };
const TIP = { w: 240, h: 60 };

type At = { readonly x: number; readonly y: number };
type Size = { readonly w: number; readonly h: number };
/** How much of some parts a tooltip lies over, the whole of one as 1, and how far it stands from its anchor. */
const hidden = (at: At, tip: Size, parts: readonly (At & Size)[]): number => parts.reduce((n, c) => n + (Math.max(0, Math.min(at.x + tip.w, c.x + c.w) - Math.max(at.x, c.x)) * Math.max(0, Math.min(at.y + tip.h, c.y + c.h) - Math.max(at.y, c.y))) / (c.w * c.h), 0);
const gapTo = (at: At, tip: Size, a: At & Size): number => Math.hypot(Math.max(0, a.x - at.x - tip.w, at.x - a.x - a.w), Math.max(0, a.y - at.y - tip.h, at.y - a.y - a.h));

describe("a tooltip's place", () => {
  it("stands above its anchor, centred, where nothing is kept clear", () => {
    expect(placeTip({ x: 500, y: 600, w: 100, h: 140 }, TIP, ROOM)).toEqual({ x: 430, y: 532 });
  });

  it("stands beside its anchor where that is asked and a side has room, and above it where none has", () => {
    expect(placeTip({ x: 300, y: 300, w: 100, h: 140 }, TIP, ROOM, [], true)).toEqual({ x: 408, y: 340 });
    expect(placeTip({ x: 100, y: 300, w: 800, h: 140 }, TIP, ROOM, [], true)).toEqual({ x: 380, y: 232 });
  });

  it("stands level with its anchor where it draws a picture: at its left, at its right where that has no room, and nowhere where neither has", () => {
    const tip = { w: 230, h: 340 };
    const card = { x: 500, y: 300, w: 208, h: 295 };
    expect(placeLevel(card, tip, ROOM, 36)).toEqual({ x: 262, y: 264 });
    expect(placeLevel({ ...card, x: 40 }, tip, ROOM, 36)).toEqual({ x: 256, y: 264 });
    expect(placeLevel({ ...card, x: 200, w: 700 }, tip, ROOM, 36)).toBeNull();
    // Whole in the box, whatever that costs the level.
    expect(placeLevel({ ...card, y: 460 }, tip, ROOM, 36)).toEqual({ x: 262, y: 420 });
  });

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

  // 2026-12-24, seen on the page: a word on a lifted card had its words over the ends of the turn on the stone above the hand.
  it("covers nothing for a word on a card where one side has nothing under it, and else goes lower than what is kept clear", () => {
    const words = { w: 200, h: 90 }, card = { x: 300, y: 500, w: 160, h: 220 }, stone = { x: 380, y: 470, w: 600, h: 40 }, next = { x: 468, y: 520, w: 160, h: 200 };
    expect(placeOff(card, words, ROOM, 580, [stone], [next])).toEqual({ x: 92, y: 490 });
    expect(placeOff(card, words, ROOM, 580, [stone], [next, { ...next, x: 132 }])).toEqual({ x: 92, y: 490 });
    expect(placeOff(card, words, ROOM, 580, [{ ...stone, x: 0, w: 1024 }], [next, { ...next, x: 132 }])).toEqual({ x: 468, y: 518 });
  });

  it("stands where a part of the page says: beside it at its top, left before right, or over what lies under a line, and nowhere where that is taken", () => {
    const him = { x: 600, y: 200, w: 90, h: 260 }, tip = { w: 200, h: 120 };
    expect(placeAt("side", him, him, tip, ROOM)).toEqual({ x: 392, y: 200 });
    // Under what stands beside it there; on its other side where that goes too far down; nowhere where neither has the room.
    const next = { x: 420, y: 210, w: 60, h: 40 }, tall = { ...next, h: 400 };
    expect(placeAt("side", him, him, tip, ROOM, [next])).toEqual({ x: 392, y: 258 });
    expect(placeAt("side", him, him, tip, ROOM, [tall])).toEqual({ x: 698, y: 200 });
    expect(placeAt("side", him, him, tip, ROOM, [tall, { ...tall, x: 760 }])).toBeNull();
    const page = { x: 0, y: 0, ...ROOM }, bar = { x: 500, y: 500, w: 100, h: 20 };
    expect(placeAt("foot 450", bar, page, tip, ROOM)).toEqual({ x: 450, y: 330 });
    expect(placeAt("foot 450", bar, page, tip, ROOM, [{ x: 560, y: 400, w: 40, h: 30 }])).toEqual({ x: 352, y: 330 });
    expect(placeAt("foot 450 10 400", bar, page, tip, ROOM)).toEqual({ x: 200, y: 330 });
    // What stands over the line has its words by itself, and so has a page that says nothing.
    expect(placeAt("foot 450", { ...bar, y: 60 }, page, tip, ROOM)).toBeNull();
    expect(placeAt(null, bar, page, tip, ROOM)).toBeNull();
  });

  it("stays where it is while another opens from a word in it, unless it is no longer whole there", () => {
    const tip = { w: 300, h: 180 };
    expect(staysAt({ x: 200, y: 300 }, tip, ROOM)).toEqual({ x: 200, y: 300 });
    expect(staysAt(undefined, tip, ROOM)).toBeNull();
    expect(staysAt({ x: 200, y: 300 }, { ...tip, h: 500 }, ROOM)).toBeNull();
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

  // Regression (a first-time player, shot-0223, 2026-12-22): the Grey Man's words leaned out under him, over three cards of
  // the hand, with the stage beside him empty.
  it("stands beside a tall thing with no room over it, before it leans out under it", () => {
    const grey = { x: 1160, y: 180, w: 340, h: 410 };
    const kept = [{ x: 1200, y: 143, w: 46, h: 27 }, { x: 1110, y: 603, w: 225, h: 56 }, { x: 115, y: 603, w: 235, h: 72 }];
    const at = placeTip(grey, { w: 312, h: 177 }, { w: 1728, h: 934 }, kept);
    expect(at).toEqual({ x: 840, y: 296.5 });
  });

  // Regression (the Beast's fresh player, 2026-12-22): at 1024 by 768 a foe's long explanation lay over its own forecast, its
  // neighbour's and the line that opened the fight: every place by the foe covered one of them.
  it("stands against the box's side, level with its anchor, where every place by it covers a part kept clear", () => {
    const line = [{ x: 72, y: 76, w: 830, h: 32 }, { x: 336, y: 114, w: 302, h: 32 }];
    const signs = [494, 666, 870].map((x) => ({ x, y: 270, w: 56, h: 26 }));
    const plates = [44, 444, 616, 788].map((x) => ({ x, y: 480, w: 200, h: 60 }));
    const foe = { x: 616, y: 308, w: 156, h: 170 };
    const at = placeTip(foe, { w: 300, h: 267 }, { w: 1024, h: 768 }, [...line, ...signs, ...plates]);
    expect(at).toEqual({ x: 8, y: 205 });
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

    it("stands where it did when nothing near its anchor is clear", () => {
      const all = { x: 0, y: 200, w: 1728, h: 734 };
      expect(placeTip(block(0), tip, room, [all])).toEqual(placeTip(block(0), tip, room));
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

  // Regression (a game's lead, 2026-12-23): on a phone a kept tip of 300 px that found no clear place took its first, over the
  // whole life of whoever plays, where a strip of the hand or of the foe's plate was all it had to cover.
  it("on a phone lies over a strip of a large part before it lies over the whole of a small one", () => {
    const room = { w: 750, h: 340 }, tip = { w: 300, h: 100 };
    const life = { x: 250, y: 96, w: 170, h: 44 }, hand = { x: 60, y: 200, w: 560, h: 140 }, foe = { x: 560, y: 60, w: 180, h: 110 }, top = { x: 0, y: 0, w: 750, h: 34 };
    const anchor = { x: 300, y: 170, w: 80, h: 28 }, kept = [top, life, foe, hand];
    expect(hidden(placeTip(anchor, tip, room), tip, [life])).toBe(1);
    const at = placeTip(anchor, tip, room, kept);
    expect(hidden(at, tip, [anchor, life])).toBe(0);
    expect(hidden(at, tip, kept)).toBeLessThan(0.5);
    expect(gapTo(at, tip, anchor)).toBeLessThan(100);
  });
});

// Regression (a first-time player, 2026-12-22): what a thing of the Beast's pushes opened under its number, over two cards of
// the hand, with the stage above it empty; and at 1024 by 768 a thing's hover lay over the cage's prices.
// Regression (Only Skating's reward played by thumb, 2026-12-24): a held card's upgrade lay over the whole of the next card.
describe("a tooltip of one of a few things weighed against each other", () => {
  const room = { w: 844, h: 390 }, tip = { w: 300, h: 330 };
  const cards = [86, 320, 557].map((x) => ({ x, y: 53, w: 201, h: 172 }));

  it("stands on the thing held, and over no more than the edge of the next one", () => {
    for (const c of cards) {
      const others = cards.filter((o) => o !== c), at = placeOn(c, tip, room, others);
      expect(hidden(at, tip, [c])).toBeGreaterThan(0.95);
      for (const o of others) expect(hidden(at, tip, [o]), `the one at ${o.x}, held at ${c.x}`).toBeLessThan(0.1);
      expect([at.x >= 8, at.y >= 8, at.x + tip.w <= room.w - 8, at.y + tip.h <= room.h - 8]).toEqual([true, true, true, true]);
    }
  });
});

describe("a tooltip on a page with parts it would rather not cover", () => {
  const room = { w: 1728, h: 934 };
  const words = { w: 312, h: 120 };
  const plates = [747, 966, 1207].map((x) => ({ x, y: 603, w: 215, h: 60 }));
  const hand = { x: 290, y: 693, w: 910, h: 202 };
  const covers = (at: { x: number; y: number }, tip: { w: number; h: number }, c: { x: number; y: number; w: number; h: number }) => at.x < c.x + c.w && c.x < at.x + tip.w && at.y < c.y + c.h && c.y < at.y + tip.h;

  it("stands clear of them where another place is, though it is farther from its anchor", () => {
    const push = { x: 827, y: 637, w: 40, h: 22 };
    const at = placeSparing(push, words, room, plates, [[hand]]);
    expect([...plates, hand].filter((c) => covers(at, words, c))).toEqual([]);
    expect(covers(placeTip(push, words, room, plates), words, hand)).toBe(true);
  });

  it("gives up the page's last first where it can't be clear of them all, and none of what must stay in sight", () => {
    const sign = { x: 269, y: 349, w: 106, h: 31 };
    const all = { x: 0, y: 420, w: 1024, h: 348 };
    const thing = { x: 460, y: 308, w: 100, h: 60 };
    const tip = { w: 300, h: 180 };
    const small = { w: 1024, h: 768 };
    expect(covers(placeSparing(thing, tip, small, [], [[sign], [{ x: 0, y: 0, w: 1024, h: 300 }], [all]]), tip, sign)).toBe(false);
  });

  it("covers the part its anchor stands in, as a card's own words may lie over the hand", () => {
    const card = { x: 475, y: 693, w: 169, h: 202 };
    expect(placeSparing(card, words, room, plates, [[hand]])).toEqual(placeTip(card, words, room, plates));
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
      const at = placeSparing(anchor, tip, room, clear, [spare]);
      expect(hides(at, anchor) + clear.reduce((n, c) => n + hides(at, c), 0)).toBe(0);
      expect(away(at, anchor)).toBeLessThanOrEqual(220);
      now += spare.reduce((n, s) => n + hides(at, s), 0);
      const before = placeTip(anchor, tip, room, clear);
      was += spare.reduce((n, s) => n + hides(before, s), 0);
    }
    expect(now).toBeLessThan(was / 2);
  });

  it("stands where any tooltip does on a page that names no part to spare", () => {
    expect(placeSparing(stops[0]!, tip, room, [], [])).toEqual(placeTip(stops[0]!, tip, room));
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

  it("take the nearest free place, however far, before they lie on one in another row", () => {
    const wares = [[139, 121], [332, 121], [566, 121], [759, 121], [992, 121], [1185, 121], [139, 439], [332, 439], [566, 439], [759, 439]].map(([x, y]) => ({ x: x!, y: y!, w: 185, h: 266 }));
    const tip = { w: 356, h: 185 };
    for (const [i, ware] of wares.entries()) expect(wares.filter((c) => covers(placeOffered(ware, tip, room, wares, []), tip, c)), `ware ${i + 1}`).toEqual([]);
  });

  it("lie over the row above before they lie on a card, on a page with no room over it", () => {
    const low = { w: 1280, h: 720 }, tip = { w: 321, h: 200 };
    const three = [225, 506, 787].map((x) => ({ x, y: 248, w: 268, h: 381 }));
    for (const card of three) {
      const at = placeOffered(card, tip, low, three, [[{ x: 225, y: 137, w: 830, h: 104 }]]);
      expect(three.filter((c) => covers(at, tip, c))).toEqual([]);
      expect(at.x >= 8 && at.y >= 8 && at.x + tip.w <= low.w - 8 && at.y + tip.h <= low.h - 8).toBe(true);
    }
  });
});

// Regression (played by thumb at 844 by 390, 2026-12-24): the words of a Rest lay over the way to fix a card, and the tap
// that was meant for that one fell on the WIKI in them.
describe("what a finger holds open on a page of choices", () => {
  const room = { w: 844, h: 390 }, tip = { w: 284, h: 118 };
  const [rest, fix, on] = [{ x: 8, y: 30, w: 262, h: 236 }, { x: 304, y: 30, w: 196, h: 236 }, { x: 724, y: 252, w: 122, h: 138 }];
  const covers = (at: At, c: At & Size): boolean => hidden(at, tip, [c]) > 0;

  it("stands where it would while that is on none of the others", () => {
    const at = { x: 520, y: 40 };
    expect(placeAmong(fix, tip, room, [], [rest, on], at)).toEqual(at);
  });

  it("stands on what is held, or beside it, and on none of the others, wherever it would have stood", () => {
    for (const [held, others] of [[rest, [fix, on]], [fix, [rest, on]], [on, [rest, fix]]] as const)
      for (const would of [placeTip(held, tip, room), { x: 280, y: 60 }, { x: 8, y: 8 }]) {
        const at = placeAmong(held, tip, room, [], others, would), says = `held at ${held.x}, it would at ${would.x}, ${would.y}`;
        expect(others.filter((c) => covers(at, c)), says).toEqual([]);
        expect(at.x >= 8 && at.y >= 8 && at.x + tip.w <= room.w - 8 && at.y + tip.h <= room.h - 8, says).toBe(true);
        expect(gapTo(at, tip, held), says).toBeLessThanOrEqual(8);
      }
  });

  it("lies on none of a card's own words where another place is clear, and hides the least of the others where none is", () => {
    const cards = [120, 330, 540].map((x) => ({ x, y: 60, w: 130, h: 200 })), small = { w: 190, h: 100 };
    const by = placeAmong(cards[2]!, small, room, [], cards.slice(0, 2), { x: 440, y: 60 }, false);
    expect(hidden(by, small, cards)).toBe(0);
    const full = [0, 211, 422, 633].map((x) => ({ x, y: 0, w: 211, h: 390 })), would = { x: 158, y: 40 };
    expect(hidden(placeAmong(full[0]!, tip, room, [], full.slice(1), would), tip, full.slice(1))).toBeLessThan(hidden(would, tip, full.slice(1)));
  });
});
