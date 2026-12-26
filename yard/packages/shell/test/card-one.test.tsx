// A game that reads its cards at one size (skin `FaceReads.one`; as asked, 2026-12-24: a card's words in one size on all
// cards of a hand, and every name on one line). A stranger saw several sizes in one hand: each card's words stood as large
// as its own face had room for.

import { describe, expect, it } from "vitest";
import type { Settable } from "../src/ui/card/Card.tsx";
import { shareFace } from "../src/ui/card/Card.tsx";
import { lineNameSteps } from "../src/ui/card/name.ts";

/** Words of so many letters on a face 90 px wide, half as wide as they are high. */
const words = (letters: number): Settable => ({ lines: 1, opens: false, at: (px) => ({ px, first: px, broken: false, tall: Math.ceil((letters * px * 0.5) / 90) * px * 1.1 }) });
const share = (letters: number, one: boolean) => shareFace(words(letters), 204, 160, 120, 16, undefined, one);

describe("one size for the words of all cards", () => {
  it("is the size the game gives, however few they are, and the picture has the rest", () => {
    expect([10, 40, 80].map((n) => share(n, true).px)).toEqual([16, 16, 16]);
    expect(share(10, false).px).toBeGreaterThan(16);
    expect(share(10, true).high).toBeGreaterThan(share(80, true).high);
  });
});

// Regression (2026-12-26): what a game pins at a face's left edge, beside its picture, lay over the first letters of a face whose words had left it none.
describe("words beside what is pinned at a face's left edge", () => {
  it("are fitted to the room they have there on a face with no picture, and lose nothing on one that has it", () => {
    const beside = (letters: number) => shareFace({ ...words(letters), bare: words(1.5 * letters).at }, 204, 160, 120, 16, undefined, true), bare = beside(80);
    expect([share(40, true).high > 0, beside(40)]).toEqual([true, share(40, true)]);
    expect([share(80, true).high, bare.high, words(1.5 * 80).at(bare.px, 1)!.tall <= 160]).toEqual([0, 0, true]);
  });
});

describe("a name on one line", () => {
  it("has its letters closer, then smaller by half a px, and never a second line", () => {
    const steps = lineNameSteps(16);
    expect(steps.slice(0, 4)).toEqual([{ px: 16, wrap: false }, { px: 16, wrap: false, track: "-0.02em" }, { px: 15.5, wrap: false, track: "-0.02em" }, { px: 15, wrap: false, track: "-0.02em" }]);
    expect(steps.some((s) => s.wrap)).toBe(false);
  });
});
