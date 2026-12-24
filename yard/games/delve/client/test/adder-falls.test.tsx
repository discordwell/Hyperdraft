// The Adder's fall as the stage draws it (skin/adder-falls.ts; 2026-12-24): its head goes back and comes down flat, its neck
// falls round before it, and nothing of it stands any more; and what lies in the room after. What is read is the picture itself.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Stamp } from "../skin/batch.ts";
import { Adder, FALL } from "../skin/adder-falls.ts";
import type { Hall } from "../skin/boss.ts";
import { figure, tallOf } from "../skin/cast.ts";
import { remainsOf } from "../skin/remains.ts";

const ART = "enemy/delve_adder", WHO = "foe:1" as FigureId, HOME = 160, FLOOR = 120, TALL = tallOf(ART);
type Bitmap = { width: number; height: number; data: Uint8ClampedArray };
beforeAll(() => {
  const canvas = () => {
    const c = { width: 0, height: 0, data: new Uint8ClampedArray() as Uint8ClampedArray, getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: (image: { data: Uint8ClampedArray }) => { c.data = image.data; } }) };
    return c;
  };
  vi.stubGlobal("document", { createElement: canvas, hidden: false });
});
afterAll(() => vi.unstubAllGlobals());

/** The stage `t` ms into its fall, a cell of its to a cell of it: how high it stands over the floor, its cells, and whether it moves. */
function falling() {
  const adder = new Adder();
  adder.goesDown({ who: WHO, art: ART, x: HOME, y: FLOOR, height: TALL, her: 40 }, 0);
  return (t: number) => {
    const cells = new Set<string>(), stamp: Stamp = (image, x, y, _w, _h, alpha = 1) => {
      const { width, height, data } = image as unknown as Bitmap;
      if (alpha === 1) for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) if (data[4 * (j * width + i) + 3]! > 0) cells.add(`${x + i}:${y + j}`);
    };
    const hall: Hall = { stamp, w: 346, h: 200, unit: 1, k: 1, floor: FLOOR, t, her: { x: 40, y: FLOOR, tall: 58 }, spots: [], tread: { y: 150, w: 22 } };
    adder.fallen(hall, () => { throw new Error("it stands no more as it stood"); }, true);
    return { cells, high: FLOOR - Math.min(...[...cells].map((c) => Number(c.split(":")[1]))), moving: adder.moving(t) };
  };
}

describe("The Adder's fall", () => {
  it("throws its head back, brings it down flat with its neck before it, and then nothing of it moves", () => {
    const at = falling(), [stood, back, lies] = [at(0), at(FALL.back), at(FALL.all)];
    expect(back.high).toBeGreaterThan(stood.high);
    expect(lies.high).toBeLessThan(stood.high * .75);
    expect(lies.moving).toBe(false);
    expect(at(FALL.all + 5000).cells).toEqual(lies.cells);
  });

  // Regression (each boss's end filmed, 2026-12-24): only its head lay in the room after, cut off square.
  it("leaves its neck with its head, over the ground's edge where there is room under that and along the ground where there is none", () => {
    const head = figure(ART), along = remainsOf(ART, 1)!, over = remainsOf(ART, 1, { at: 4, free: 30 })!;
    expect(along.raster.w).toBeGreaterThan(head.w);
    expect(along.foot).toBeLessThan(4);
    expect(over.foot).toBeGreaterThan(20);
    expect(over.foot).toBeLessThanOrEqual(34);
  });
});
