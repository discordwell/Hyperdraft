// The numbers of a landing stay inside its button and out of the tooltips' way, however big a line gets (2026-12-22: a
// line of six figures ran over its button's edges, and the line's own tooltip stood on the first foe's).

import { describe, expect, it } from "vitest";
import { landSizes } from "../line.tsx";

/** A digit of the plain face the narrow one falls back to, in em. */
const DIGIT = 0.556;
const digits = (n: number): number => String(n).length * DIGIT;

describe("a landing's button", () => {
  it("writes what it deals and what that leaves inside its own width, at any size of number", () => {
    for (const [wide, phone] of [[148, false], [92, true], [85, true]] as const)
      for (const n of [7, 38, 420, 2119, 11816, 118164, 1181640, 98765432])
        for (const from of [36, 895, 7000, 250000]) {
          const to = Math.max(0, from - n);
          const s = landSizes(wide, n, from, to, null, phone);
          const at = `${n} on ${from}, ${wide} wide`;
          expect(s.deals * digits(n) + (s.word ? (phone ? 12 : 16) * 2.6 : 0), at).toBeLessThanOrEqual(wide - 8);
          expect((s.before ? digits(from) + digits(to) + 1.5 : digits(to) + 1.5) * s.leaves + (phone ? 13 : 19), at).toBeLessThanOrEqual(wide - 6);
          expect([s.deals, s.leaves].every((x) => x >= 11), at).toBe(true);
        }
  });

  it("is as big as it ever was while its numbers are small", () => {
    expect(landSizes(148, 38, 36, 0, null, false)).toEqual({ deals: 26, word: true, leaves: 16, before: true });
    expect(landSizes(92, 38, 36, 0, null, true)).toEqual({ deals: 15, word: true, leaves: 11, before: true });
  });
});
