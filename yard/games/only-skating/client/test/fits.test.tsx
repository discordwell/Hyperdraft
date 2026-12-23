// The numbers of a landing stay inside its button and out of the tooltips' way, however big a line gets (2026-12-22: a
// line of six figures ran over its button's edges, and the line's own tooltip stood on the first foe's).

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { dealt, landRect, landSizes } from "../line.tsx";
import { lookedAtBox } from "./hand-boxes.ts";
import { PAGE_CARD, cardMost, pickSize } from "../page-card.ts";
import { layoutOf } from "../table.tsx";
import { shopCard } from "../views.tsx";

/** A digit of the plain face the narrow one falls back to, in em. */
const DIGIT = 0.556;
const digits = (n: number): number => String(n).length * DIGIT;
/** What it deals as it is written there, a phone's cut short ("1.18M"), in em. */
const written = (n: number, phone: boolean): number => [...dealt(n, phone)].reduce((em, c) => em + (/[a-z]/i.test(c) ? 0.7 : DIGIT), 0);

describe("a landing's button", () => {
  it("writes what it deals and what that leaves inside its own width, at any size of number", () => {
    for (const [wide, phone] of [[204, false], [181, false], [150, false], [110, false], [124, true], [92, true], [62, true]] as const)
      for (const n of [7, 38, 420, 2119, 11816, 118164, 1181640, 98765432])
        for (const from of [36, 895, 7000, 250000]) {
          // Six figures of health leave a sign beside them no 62 px: it lies over his health then, as wide as his part.
          if (wide < 80 && from > 7000) continue;
          const to = Math.max(0, from - n);
          const s = landSizes(wide, n, from, to, null, phone);
          const at = `${n} on ${from}, ${wide} wide`;
          expect(s.deals * written(n, phone) + (s.word ? (phone ? 12 : 16) * 2.6 : 0), at).toBeLessThanOrEqual(wide - 8);
          const leaves = (s.before ? digits(from) + digits(to) + 1.5 : digits(to) + 1.5) * s.leaves + (s.heart ? (phone ? 13 : 19) : 0);
          expect(leaves, at).toBeLessThanOrEqual(wide - 6);
          // A sign wide enough for two rows has the two beside each other in the first.
          if (!phone && wide >= 180) expect(leaves + s.deals * written(n, phone) + (s.word ? 16 * 2.6 : 0), at).toBeLessThanOrEqual(wide - 8);
          expect([s.deals, s.leaves].every((x) => x >= 11), at).toBe(true);
        }
  });

  it("is as big as it ever was while its numbers are small", () => {
    expect(landSizes(204, 38, 36, 0, null, false)).toEqual({ deals: 26, word: true, leaves: 16, before: true, heart: true });
    expect(landSizes(110, 38, 36, 0, null, false)).toMatchObject({ deals: 26, word: true, leaves: 16 });
    expect(landSizes(92, 38, 36, 0, null, true)).toEqual({ deals: 15, word: true, leaves: 11, before: true, heart: true });
  });

  // Regression (2026-12-23, a player at Lord Alabaster, 900 and up again with 1300): the sign said a heart and "→ 0".
  it("says the health he has before the arrow, and leaves the heart out where there is no room for both", () => {
    expect(landSizes(151, 2373, 900, 0, 1300, false, 1)).toMatchObject({ before: true, heart: false });
    expect(landSizes(110, 40, 18, 0, null, false, 1)).toMatchObject({ before: true, heart: false });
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
          for (const cost of [0, 1, 2, 3]) expect(lookedAtBox(l, 5, 2, cost).y, `a raised card of ${cost}, ${n} at ${w}`).toBeGreaterThanOrEqual(r.y + r.h - (w === 1728 ? 1 : 6));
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
    for (const [w, h] of [[1696, 876], [1600, 780], [2400, 1300]] as const) {
      const c = shopCard({ w, h });
      expect(7 * c.w + 6 * 12 + 40, `${w}x${h}`).toBeLessThanOrEqual(w);
      expect(2 * (c.h + 24 + 26) + 162 + 2 * 14, `${w}x${h}`).toBeLessThanOrEqual(h);
    }
  });
});
