// The numbers of a landing stay inside its button and out of the tooltips' way, however big a line gets (2026-12-22: a
// line of six figures ran over its button's edges, and the line's own tooltip stood on the first foe's).

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { dealt, landRect, landSizes, signLeast } from "../line.tsx";
import { lookedAtBox } from "./hand-boxes.ts";
import { under } from "../over.tsx";
import { PAGE_CARD, cardMost, pickSize } from "../page-card.ts";
import { layoutOf } from "../table.tsx";
import { shopCard } from "../views.tsx";

/** A digit of the plain face the narrow one falls back to, in em. */
const DIGIT = 0.556;
const digits = (n: number): number => String(n).length * DIGIT;
/** What it deals as it is written there, a phone's cut short ("1.18M"), in em. */
const written = (n: number, phone: boolean): number => [...dealt(n, phone)].reduce((em, c) => em + (/[a-z]/i.test(c) ? 0.7 : DIGIT), 0);

describe("a landing's button", () => {
  /** What stands beside the numbers of a sign, in px: its edge, "LAND", the heart, who gets up and who goes with him. */
  const [pad, land, heart, gets, goes] = [(p: boolean) => (p ? 8 : 14), (p: boolean) => (p ? 12 : 16) * 2.6, (p: boolean) => (p ? 12 : 18), (p: boolean) => (p ? 11 : 16), (p: boolean) => (p ? 22 : 34)] as const;
  /** Every width a foe's part of the stone has on a desk, from alone to six of them in the lowest window, and on a phone. */
  const DESK = [210, 202, 186, 181, 175, 160, 148, 139, 126, 118, 110, 99, 81];

  // Regression (2026-12-23, a player at the Last Park): the sign said a heart and "→ 0", for the first number fell away where three
  // stood against her or the landing had four figures, and what a foe has was read as missing.
  it("says what it deals, what he has and what he keeps inside its own width, at every width and any size of number", () => {
    for (const [wide, phone] of [...DESK.map((w) => [w, false] as const), [150, true], [124, true], [92, true], [79, true]] as const)
      for (const n of [7, 38, 420, 2119, 11816, 118164])
        for (const [from, to] of [[36, 0], [38, 31], [144, 57], [895, 0], [1300, 1213]] as const)
          for (const [up, twice] of [[null, false], [540, false], [540, true]] as const)
            for (const also of [0, 2]) {
              // Whoever gets up again is a boss, and never one of six.
              if (up !== null && wide < 110) continue;
              const s = landSizes(wide, n, from, to, up, phone, also, twice);
              const at = `${n} on ${from} leaves ${to}${up === null ? "" : `, up with ${up}${twice ? " and down again" : ""}`}, ${also} more, ${wide} wide${phone ? " on a phone" : ""}`;
              const deals = s.deals * written(n, phone) + (s.word ? land(phone) : 0);
              const leaves = (digits(from) + (s.brief ? 0 : digits(to) + 1.5) + (up === null ? 0 : digits(up) + (twice ? DIGIT + 1.5 : 0))) * s.leaves + (s.heart ? heart(phone) : 0) + (up === null ? 0 : gets(phone));
              // A sign wide enough for two rows has the two beside each other in the first, and those who go with him in the second.
              const rows = !phone && wide >= 180 ? [deals + leaves] : [deals + (s.alsoUp ? goes(phone) : 0), leaves + (also > 0 && !s.alsoUp ? goes(phone) : 0)];
              expect(Math.max(...rows), at).toBeLessThanOrEqual(wide - pad(phone));
              // The first number is left out of one who falls twice alone, for its second "→ 0".
              expect(s.brief && !twice, at).toBe(false);
              if (wide >= 99 && up === null) expect(Math.min(s.deals, s.leaves), at).toBeGreaterThanOrEqual(10);
            }
  });

  it("is as large as its rows have room for while its numbers are small", () => {
    expect(landSizes(204, 38, 36, 0, null, false)).toEqual({ deals: 26, word: true, leaves: 16, heart: true, alsoUp: false, brief: false });
    expect(landSizes(110, 38, 36, 0, null, false)).toMatchObject({ deals: 22, word: true, leaves: 16 });
    expect(landSizes(92, 38, 36, 0, null, true)).toEqual({ deals: 15, word: true, leaves: 11, heart: true, alsoUp: false, brief: false });
  });

  it("gives up the heart before the size of a number, and the word before either gets small", () => {
    expect(landSizes(186, 174, 144, 0, null, false)).toMatchObject({ word: true, heart: false, leaves: 16 });
    expect(landSizes(186, 118164, 338, 0, null, false)).toMatchObject({ deals: 26, word: false, leaves: 16 });
  });

  it("has room on a phone for both numbers beside the health of whoever it is", () => {
    for (const most of [36, 144, 895, 1300]) {
      const s = landSizes(signLeast(most), 4120, most, most - 7, null, true);
      expect([s.leaves, s.deals >= 11], `${most}`).toEqual([11, true]);
    }
  });
});

// Regression (2026-12-23): the sign stood at a foe's feet and hid him from the knee down, so that nobody was seen to walk or strike.
describe("a landing's sign", () => {
  it("stands on the stone under a foe's health and over the hand, clear of his boots, at every size", () => {
    for (const [w, h] of [[1728, 934], [1366, 768], [1024, 768]] as const)
      for (const n of [1, 3, 5]) {
        const fits = boxFor({ w, h });
        if (!fits.ok) throw new Error(`${w} by ${h} has no box`);
        const l = layoutOf(fits.box, Array.from({ length: n }, (_, i) => ({ uid: i + 1, enemy: "trooper" })));
        for (const f of l.foes) {
          const r = landRect(f.plate);
          expect(r.y, `${n} at ${w}`).toBeGreaterThan(f.plate.y + 0.4 * f.plate.h);
          expect(r.y + r.h, `${n} at ${w}`).toBeLessThan(l.hand.y + 8);
          expect([r.x, r.w], `${n} at ${w}`).toEqual([f.plate.x, f.plate.w]);
          // The card looked at stands whole under it; in a lower window five signs of three rows lie on a hair of its picture.
          for (const cost of [0, 1, 2, 3]) expect(lookedAtBox(l, 5, 2, cost).y, `a raised card of ${cost}, ${n} at ${w}`).toBeGreaterThanOrEqual(r.y + r.h - (w === 1728 ? 1 : 7));
        }
      }
  });
});

describe("cards to pick from", () => {
  it("fill the page: about 300 wide in the owner's window, inside the room at every size, a card's own shape", () => {
    const three = pickSize(3, { w: 1696, h: 770 }, 24, cardMost(934));
    expect(three.w).toBeGreaterThanOrEqual(290);
    for (const n of [1, 3, 5])
      for (const [w, h] of [[1696, 770], [1248, 560], [820, 250], [726, 196]] as const) {
        const s = pickSize(n, { w, h }, 24, cardMost(h));
        const at = `${n} in ${w}x${h}`;
        expect(n * s.w + (n - 1) * 24, at).toBeLessThanOrEqual(w);
        expect(s.h, at).toBeLessThanOrEqual(h);
        expect(Math.abs(s.w / s.h - PAGE_CARD.w / PAGE_CARD.h), at).toBeLessThan(0.01);
      }
  });

  it("stand two shelves deep in the shop with their prices and the parts, over the kerb", () => {
    // Regression (2026-12-24): in a page of 1024 by 768 the parts lay under the signs at its corner.
    const least = under({ box: { size: { w: 1024, h: 768 }, form: "desk" } } as unknown as Parameters<typeof under>[0]);
    for (const [w, h] of [[1696, 876], [1600, 780], [2400, 1300], [least.w, least.h]] as const) {
      const c = shopCard({ w, h });
      expect(7 * c.w + 6 * 12 + 40, `${w}x${h}`).toBeLessThanOrEqual(w);
      expect(2 * (c.h + 24 + 26) + c.parts + 2 * 14, `${w}x${h}`).toBeLessThanOrEqual(h);
      expect(c.parts, `a part's words at ${w}x${h}`).toBeGreaterThanOrEqual(120);
    }
  });
});
