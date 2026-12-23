// A card face's picture window (ui/card/Card.tsx `windowHeight`): half the window's width on a hand card's face, and on a
// face wider than 3 by 4 (a card laid over two or three blocks) about the window a one-block face of its height has. Regression (ask
// T7-wide-card-words, the second game's slice, 2026-12-10): the window was half the face's width, so a two-block face's
// was twice as tall and its words got a thin strip (the laid Mattock's numbers at 10.84 px beside 13.9 to 15.9 px on the
// one-block cards of its course). The words as drawn, in the browser: gfx/input/wide-card.spec.ts.

import { describe, expect, it } from "vitest";
import { ART_STEPS, FACE_ASPECT, GLYPH_WINDOW, WORDS_AIR, tallStep, tallWindow, windowHeight } from "../src/ui/card/Card.tsx";
import { TALL_STEPS } from "../src/ui/card/tall.ts";

const pad = (w: number) => (w < 136 ? 5 : 7);
const win = (w: number, h: number, step = 0) => windowHeight(w - 2 * pad(w), h, pad(w), step);

describe("a card face's picture window", () => {
  it("is half its width on the faces games draw in a hand, a reward and a deck, as before", () => {
    for (const [w, h] of [
      [104, 146],
      [120, 170],
      [128, 178],
      [152, 212],
    ] as const)
      for (let step = 0; step < ART_STEPS.length; step++) expect(win(w, h, step), `${w} by ${h}, step ${step}`).toBe(Math.round(((w - 2 * pad(w)) / 2) * ART_STEPS[step]!));
  });

  it("is about a one-block face's on a face two or three blocks wide, never half the wide face's width", () => {
    for (const [one, h] of [
      [128, 178],
      [104, 146],
      [140, 150],
    ] as const)
      for (const blocks of [2, 3]) {
        const w = blocks * one + (blocks - 1) * 10;
        for (let step = 0; step < ART_STEPS.length; step++) {
          const at = `${blocks} blocks of ${one} by ${h}, step ${step}`;
          expect(win(w, h, step), at).toBeLessThanOrEqual(win(one, h, step) + 3);
          expect(win(w, h, step), at).toBeGreaterThanOrEqual(Math.min(win(one, h, step), Math.round(((h * 3) / 4 / 2 - 7) * ART_STEPS[step]!)));
        }
      }
  });
});

// The lead of Only Skating (2026-12-22): every card has a picture now, and in the hand it was 112 by 56 px at the desk
// over as much as 70 px of blank under a short text. A whole window grows into what the fitted words leave.
describe("a picture window over a short text", () => {
  const FACES = [
    [104, 146],
    [120, 170],
    [152, 212],
    [188, 262],
  ] as const;
  const grown = (w: number, h: number, free: number) => tallWindow(w - 2 * pad(w), h, pad(w), tallStep(w - 2 * pad(w), h, pad(w), free));

  it("takes the height the words leave: a hand card's, 55 px whole, is 78 over two lines and 86 over one", () => {
    // 120 by 170: the words' box is 73 px, two lines at 16 px take 39 of it and one line 20.
    expect([grown(120, 170, 34), grown(120, 170, 53)]).toEqual([78, 86]);
  });

  it("stays as it was where the words fill their box", () => {
    for (const [w, h] of FACES) for (const free of [0, 4, WORDS_AIR]) expect(grown(w, h, free), `${w} by ${h}, ${free} px free`).toBe(win(w, h));
  });

  it("leaves the words their air at every height they could leave, and is never taller than 0.78 of its width", () => {
    for (const [w, h] of FACES)
      for (let free = WORDS_AIR; free <= 160; free++) {
        const more = grown(w, h, free) - win(w, h);
        expect(free - more, `${w} by ${h}, ${free} px free`).toBeGreaterThanOrEqual(WORDS_AIR);
        expect(win(w, h) + more).toBeLessThanOrEqual(Math.round((w - 2 * pad(w)) * TALL_STEPS.at(-1)!));
      }
  });

  it("on a card laid over two blocks stands no taller than on a one-block face of its height", () => {
    const h = 178;
    expect(grown(266, h, 160)).toBeLessThanOrEqual(grown(Math.ceil(h * FACE_ASPECT), h, 160) + 1);
  });

  // Regression (the Beast's fresh player, 2026-12-22): Thumbnail Face's and Triple Dog Dare's pictures were a dark strip
  // with nothing in it, too low for the glyph and taken from the words.
  it("with a glyph for a picture holds it at every step, or is gone", () => {
    for (const [w, h] of [[96, 134], [120, 170], [168, 235]] as const) {
      const [glyph, painted] = [GLYPH_WINDOW, 0].map((least) => ART_STEPS.map((_, step) => windowHeight(w - 2 * pad(w), h, pad(w), step, least)));
      expect(glyph).toEqual(painted!.map((x) => (x >= GLYPH_WINDOW ? x : 0)));
      expect(painted!.some((x) => x > 0 && x < GLYPH_WINDOW), `${w} wide`).toBe(true);
    }
  });
});
