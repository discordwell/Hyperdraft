// The Gas Toad's fall as the stage draws it (skin/toad-falls.ts; 2026-12-24): it swells, its gas goes out of it and up, and
// an empty skin lies there that nothing moves any more. What is read is the picture itself.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Stamp } from "../skin/batch.ts";
import type { Hall } from "../skin/boss.ts";
import { figure, tallOf } from "../skin/cast.ts";
import { remainsOf } from "../skin/remains.ts";
import { FALL, Toad } from "../skin/toad-falls.ts";

const ART = "enemy/delve_toad", WHO = "foe:1" as FigureId, HOME = 160, FLOOR = 120, TALL = tallOf(ART);
type Bitmap = { width: number; height: number; data: Uint8ClampedArray };
beforeAll(() => {
  const canvas = () => {
    const c = { width: 0, height: 0, data: new Uint8ClampedArray() as Uint8ClampedArray, getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: (image: { data: Uint8ClampedArray }) => { c.data = image.data; } }) };
    return c;
  };
  vi.stubGlobal("document", { createElement: canvas, hidden: false });
});
afterAll(() => vi.unstubAllGlobals());

/** The stage `t` ms into its fall with `gas` blocks in its sack: how high its body stands over the floor, how many puffs of gas are in the air and how high the highest is, and whether anything moves. */
function falling(gas: number) {
  const toad = new Toad();
  toad.goesDown({ who: WHO, art: gas === 0 ? ART : `${ART}+gas-${gas}`, x: HOME, y: FLOOR, height: TALL, her: 40 }, 0);
  return (t: number) => {
    let top = Infinity, puffs = 0, air = Infinity;
    const stamp: Stamp = (image, x, y, _w, _h, alpha = 1) => {
      if (alpha < 1) return void (puffs++, air = Math.min(air, y));
      const { width, height, data } = image as unknown as Bitmap;
      for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) if (data[4 * (j * width + i) + 3]! > 0) top = Math.min(top, y + j);
    };
    const hall: Hall = { stamp, w: 346, h: 200, unit: 1, k: 1, floor: FLOOR, t, her: { x: 40, y: FLOOR, tall: 58 }, spots: [], tread: { y: 150, w: 22 } };
    toad.fallen(hall, () => { throw new Error("it stands no more as it stood"); }, true);
    return { high: FLOOR - top, puffs, air: FLOOR - air, moving: toad.moving(t) };
  };
}

describe("The Gas Toad's fall", () => {
  it("swells up, lets all its gas out over itself, and lies flat with nothing in the air", () => {
    const at = falling(3), [stood, full, goes, lies] = [at(0), at(FALL.full), at((FALL.full + FALL.flat) / 2), at(4000)];
    expect(full.high).toBeGreaterThan(stood.high);
    expect(goes.puffs).toBeGreaterThan(3);
    expect(goes.air).toBeGreaterThan(goes.high);
    expect(lies.high).toBeLessThan(stood.high * .65);
    expect([lies.puffs, lies.moving]).toEqual([0, false]);
  });

  it("lets out more the more its sack holds", () => {
    const t = (FALL.full + FALL.flat) / 2;
    expect(falling(4)(t).puffs).toBeGreaterThan(falling(0)(t).puffs);
  });

  it("leaves its empty skin in the room, flat and wider than it stood", () => {
    const stood = figure(ART), skin = remainsOf(ART, 1)!.raster;
    expect(skin.h).toBeLessThan(stood.h * .65);
    expect(skin.w).toBeGreaterThan(stood.w);
  });
});
