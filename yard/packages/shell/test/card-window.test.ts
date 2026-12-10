// A card face's picture window (ui/card/Card.tsx `windowHeight`): half the window's width on a hand card's face, and on a
// face wider than 3 by 4 (a card laid over two or three blocks) about the window a one-block face of its height has. Regression (ask
// T7-wide-card-words, the second game's slice, 2026-12-10): the window was half the face's width, so a two-block face's
// was twice as tall and its words got a thin strip (the laid Mattock's numbers at 10.84 px beside 13.9 to 15.9 px on the
// one-block cards of its course). The words as drawn, in the browser: gfx/input/wide-card.spec.ts.

import { describe, expect, it } from "vitest";
import { ART_STEPS, windowHeight } from "../src/ui/card/Card.tsx";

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
