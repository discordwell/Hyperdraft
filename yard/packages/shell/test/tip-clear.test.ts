// Where words open (ui/Tip.tsx): by the thing they are of, and over nothing a player reads or presses while he reads them
// (T7-tip-clear). Each page here is one as it stood when somebody could not see, or not press, what the words lay on.

import { describe, expect, it } from "vitest";
import { placeAmong, placeOff, placeOffered, placeOver, placeTip } from "../src/ui/Tip.tsx";

type At = { readonly x: number; readonly y: number };
type Size = { readonly w: number; readonly h: number };
type Box = At & Size;
const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });
const row = (xs: readonly number[], y: number, w: number, h: number) => xs.map((x) => box(x, y, w, h));
/** The boxes that words of this size lie over there. */
const under = (at: At, tip: Size, parts: readonly Box[]) => parts.filter((c) => at.x < c.x + c.w && c.x < at.x + tip.w && at.y < c.y + c.h && c.y < at.y + tip.h);
const gap = (at: At, tip: Size, a: Box) => Math.hypot(Math.max(0, a.x - at.x - tip.w, at.x - a.x - a.w), Math.max(0, a.y - at.y - tip.h, at.y - a.y - a.h));

const DESK = { w: 1728, h: 934 }, PHONE = { w: 844, h: 390 };

describe("the words of a thing", () => {
  const hand = row([290, 475, 660, 845, 1030], 693, 169, 202), plates = row([115, 452, 788, 1110, 1433], 603, 230, 60);
  const plate = box(87, 457, 222, 68), two = row([120, 303], 733, 175, 190), blocks = row([83, 205.5, 328], 558, 116, 152);
  const things = row([396, 714, 1032], 232, 300, 308), pays = [box(575, 147, 777, 57), box(453, 565, 822, 262)];

  it.each([
    ["a card of the Beast's hand, not on it, its neighbours or the plates (2026-12-22)", hand, hand, plates, [{ w: 310, h: 98 }]],
    ["delve's blocks, not on the hero's health or the hand (2026-12-22)", blocks, [], [plate, ...two], [{ w: 300, h: 58 }]],
    ["one of three keepsakes, not on another, the gold or DIG ON (2026-12-22)", things, things, pays, [{ w: 247, h: 60 }, { w: 311, h: 260 }]],
  ])("stand by %s", (_, anchors, own, kept, sizes) => {
    for (const a of anchors)
      for (const tip of sizes) {
        const others = [...kept, ...own.filter((c) => c !== a)];
        const at = placeTip(a, tip, DESK, others);
        expect(under(at, tip, [a, ...others]), `at ${a.x}, ${tip.h} high`).toEqual([]);
      }
  });

  // Last Train's first fight, 2026-12-23: the lever's words opened in the page's far corner, 1,124 px from it.
  it("stay by it where no place there is clear", () => {
    const kept = [box(1281, 633, 239, 79), box(364, 720, 908, 208), box(1480, 716, 46, 42), box(1480, 678, 236, 248)], lever = box(1480, 876, 236, 50), tip = { w: 311, h: 80 };
    expect(gap(placeTip(lever, tip, DESK, kept), tip, lever)).toBeLessThan(250);
  });

  it("stand beside the whole card for a word on it, in a game that asks for that", () => {
    const tip = { w: 268, h: 90 };
    for (const card of row([160, 700], 500, 190, 220)) {
      const at = placeOff(card, tip, { w: 1024, h: 768 }, 600)!;
      expect(under(at, tip, [card])).toEqual([]);
      expect(gap(at, tip, card)).toBeLessThan(20);
    }
  });

  // The Beast, 2026-12-22: with a card held over a thing, its words stood on what the card would do to it and on END TURN.
  it("stand over it while a card is held there, and cover no number", () => {
    const figures = row([747, 1030, 1306], 373, 210, 226), signs = row([824, 1107, 1383], 335, 56, 27), numbers = [...signs, ...row([740, 1023, 1299], 602, 230, 60), box(1410, 700, 220, 200)], tip = { w: 312, h: 156 };
    for (const f of figures) expect(under(placeOver(f, tip, DESK, numbers)!, tip, [f, ...numbers])).toEqual([]);
  });

  // The Beast's reward, 2026-12-24: the words of a sign on the third card lay over its picture and over the second card.
  it("lie on none of the cards offered, nor on what stands over them", () => {
    const cards = row([404, 716, 1027], 352, 297, 421), over = box(404, 219, 920, 126);
    for (const tip of [{ w: 331, h: 95 }, { w: 356, h: 163 }])
      for (const c of cards) {
        const grown = box(c.x - 6, c.y - 17, c.w + 12, c.h + 17);
        expect(under(placeOffered(grown, tip, DESK, cards, [[over]]), tip, [...cards, grown, over])).toEqual([]);
      }
  });

  // By thumb, 2026-12-24: the words of a Rest lay over the way to fix a card, and the tap meant for that fell on the WIKI in them.
  it("held open by a finger, lie on none of the other choices of the page", () => {
    const choices = [box(8, 30, 262, 236), box(304, 30, 196, 236), box(724, 252, 122, 138)], tip = { w: 284, h: 118 };
    for (const held of choices)
      for (const would of [placeTip(held, tip, PHONE), { x: 280, y: 60 }]) {
        const others = choices.filter((c) => c !== held);
        const at = placeAmong(held, tip, PHONE, [], others, would);
        expect(under(at, tip, others)).toEqual([]);
        expect(at.x >= 0 && at.y >= 0 && at.x + tip.w <= PHONE.w && at.y + tip.h <= PHONE.h).toBe(true);
      }
  });
});
