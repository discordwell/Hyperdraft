// The numbers of a landing stay inside its button and out of the tooltips' way, however big a line gets (2026-12-22: a
// line of six figures ran over its button's edges, and the line's own tooltip stood on the first foe's).

import { describe, expect, it } from "vitest";
import { dealt, landSizes } from "../line.tsx";
import { PAGE_CARD, cardMost, pickSize } from "../page-card.ts";
import { shopCard } from "../views.tsx";

/** A digit of the plain face the narrow one falls back to, in em. */
const DIGIT = 0.556;
const digits = (n: number): number => String(n).length * DIGIT;
/** What it deals as it is written there, a phone's cut short ("1.18M"), in em. */
const written = (n: number, phone: boolean): number => [...dealt(n, phone)].reduce((em, c) => em + (/[a-z]/i.test(c) ? 0.7 : DIGIT), 0);

describe("a landing's button", () => {
  it("writes what it deals and what that leaves inside its own width, at any size of number", () => {
    for (const [wide, phone] of [[148, false], [92, true], [85, true]] as const)
      for (const n of [7, 38, 420, 2119, 11816, 118164, 1181640, 98765432])
        for (const from of [36, 895, 7000, 250000]) {
          const to = Math.max(0, from - n);
          const s = landSizes(wide, n, from, to, null, phone);
          const at = `${n} on ${from}, ${wide} wide`;
          expect(s.deals * written(n, phone) + (s.word ? (phone ? 12 : 16) * 2.6 : 0), at).toBeLessThanOrEqual(wide - 8);
          expect((s.before ? digits(from) + digits(to) + 1.5 : digits(to) + 1.5) * s.leaves + (phone ? 13 : 19), at).toBeLessThanOrEqual(wide - 6);
          expect([s.deals, s.leaves].every((x) => x >= 11), at).toBe(true);
        }
  });

  it("is as big as it ever was while its numbers are small", () => {
    expect(landSizes(148, 38, 36, 0, null, false)).toEqual({ deals: 26, word: true, leaves: 16, before: true });
    expect(landSizes(92, 38, 36, 0, null, true)).toEqual({ deals: 15, word: true, leaves: 11, before: true });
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
