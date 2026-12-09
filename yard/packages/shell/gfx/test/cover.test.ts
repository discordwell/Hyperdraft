// What a card in reach shows through what lies over it (cover.ts `shownOf`), on photographs made in code: a card of
// words and a motif, drawn clear, under a veil, under a bar over its lower half, under a cover with a pattern of its
// own, and under a badge on one corner. The HE check (2026-12-09) found the bar read whole: the box's spread with half
// a card and a flat bar was 0.73 to 0.86 of the card's own, over a floor of 0.3, so a choice whose cards had their
// words covered passed.

import { describe, expect, it } from "vitest";
import type { Lifted, Pixels } from "../cover.ts";
import { shownOf } from "../cover.ts";

const W = 200;
const H = 300;
const BOX = { x: 40, y: 0, w: 120, h: 170 };
const card: Lifted = { uid: 1, name: "a card", box: BOX, alpha: 1, layers: [] };

/** A photograph of `W` by `H`, each pixel's grey from `grey(x, y)`. */
function photo(grey: (x: number, y: number) => number): Pixels {
  const rgba = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const v = Math.max(0, Math.min(255, Math.round(grey(x, y))));
      rgba.set([v, v, v, 255], (y * W + x) * 4);
    }
  return { width: W, height: H, rgba };
}

/** The card as drawn with nothing over it: a pale face, a dark motif above, lines of words below. */
const bare = photo((x, y) => {
  const cx = x - BOX.x;
  const cy = y - BOX.y;
  if (cx < 0 || cx >= BOX.w || cy < 0 || cy >= BOX.h) return 40;
  if (cy > 30 && cy < 80 && cx > 20 && cx < 100) return (cx + cy) % 17 < 8 ? 30 : 90;
  if (cy > 95 && cy < 160 && cy % 12 < 6 && cx > 10 && cx < 110) return (cx * 7) % 5 < 3 ? 20 : 235;
  return 235 + ((cx * 3 + cy) % 4);
});

const inBox = (x: number, y: number) => x >= BOX.x && x < BOX.x + BOX.w && y >= BOX.y && y < BOX.y + BOX.h;
const shown = (drawn: Pixels) => shownOf(drawn, bare, [card])[0]!.shown;

describe("shownOf", () => {
  it("reads a clear card whole", () => {
    expect(shown(bare)).toBe(1);
  });

  it("reads a 90% black veil as a tenth of the card", () => {
    const veiled = photo((x, y) => {
      const i = (y * W + x) * 4;
      return inBox(x, y) ? bare.rgba[i]! * 0.1 : bare.rgba[i]!;
    });
    expect(shown(veiled)).toBeCloseTo(0.1, 1);
  });

  it("reads a bar over the lower half of the card, where its words are, as the card hidden", () => {
    const barred = photo((x, y) => (inBox(x, y) && y >= BOX.y + BOX.h * 0.45 ? 36 : bare.rgba[(y * W + x) * 4]!));
    expect(shown(barred)).toBeLessThan(0.1);
  });

  it("reads a cover with a pattern of its own as the card hidden", () => {
    const striped = photo((x, y) => (inBox(x, y) ? ((x + y) % 10 < 5 ? 20 : 220) : bare.rgba[(y * W + x) * 4]!));
    expect(shown(striped)).toBeLessThan(0.1);
  });

  it("forgives one corner of the card under a badge", () => {
    const badged = photo((x, y) => (inBox(x, y) && x >= BOX.x + 70 && y < BOX.y + 40 ? 200 : bare.rgba[(y * W + x) * 4]!));
    expect(shown(badged)).toBeGreaterThan(0.9);
  });
});
