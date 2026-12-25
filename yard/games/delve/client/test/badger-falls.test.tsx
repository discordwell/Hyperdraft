// The Badger's fall as the stage draws it (skin/badger-falls.ts; 2026-12-24): he goes over into the hole he dug, his own
// earth comes down on him, and what is left is a mound with his nose and his claws out of it. What is read here is the
// picture itself.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { SLEEPS } from "../foe-looks.ts";
import type { Stamp } from "../skin/batch.ts";
import { Badger, FALL, grave } from "../skin/badger-falls.ts";
import { BEATEN, type Hall } from "../skin/boss.ts";
import { figure, tallOf } from "../skin/cast.ts";

const ART = "enemy/delve_badger", WHO = "foe:1" as FigureId, HOME = 160, FLOOR = 120, TALL = tallOf(ART);
type Bitmap = { width: number; height: number; data: Uint8ClampedArray };
beforeAll(() => {
  const canvas = () => {
    const c = { width: 0, height: 0, data: new Uint8ClampedArray() as Uint8ClampedArray, getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: (image: { data: Uint8ClampedArray }) => void (c.data = image.data), fillRect: () => {}, drawImage: () => {} }) };
    return c;
  };
  vi.stubGlobal("document", { createElement: canvas, hidden: false });
});
afterAll(() => vi.unstubAllGlobals());

/** The stage `t` ms into his fall, a cell of his to a cell of it: the ink of each cell, and the figure of him it had the stage stand there. */
function falling(as = "woken-1") {
  const badger = new Badger(), stands: string[] = [];
  badger.goesDown({ who: WHO, art: `${ART}+${as}`, x: HOME, y: FLOOR, height: TALL, her: 40 }, 0);
  return (t: number) => {
    const cells = new Map<string, number>();
    const stamp: Stamp = (image, x, y, _w, _h, alpha = 1) => {
      const { width, height, data } = image as unknown as Bitmap;
      if (alpha === 1) for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) { const o = 4 * (j * width + i); if (data[o + 3]! > 0) cells.set(`${x + i}:${y + j}`, (data[o]! << 16) | (data[o + 1]! << 8) | data[o + 2]!); }
    };
    const hall: Hall = { stamp, w: 346, h: 140, unit: 1, k: 1, floor: FLOOR, t, her: { x: 40, y: FLOOR, tall: 58 }, spots: [], tread: { y: 150, w: 22 } };
    stands.length = 0;
    badger.fallen(hall, (art) => void stands.push(art), true);
    return { cells: [...cells], stands: [...stands], moving: badger.moving(t) };
  };
}
/** The coat's blue is on nothing but him: how much of him is to be seen. */
const blue = (ink: number) => (ink & 255) > ((ink >> 16) & 255) + 40;

describe("The Badger's fall", () => {
  it("has him stand till the ground opens, then in his hole, and at the end under his own earth, where nothing moves any more", () => {
    const at = falling();
    expect([at(0), at(FALL.opens - 1), at(FALL.opens)].map((x) => x.stands)).toEqual([[`${ART}+woken-1${BEATEN}`], [`${ART}+woken-1${BEATEN}`], []]);
    const coat = [FALL.gives, FALL.lands, FALL.last].map((t) => at(t).cells.filter(([, ink]) => blue(ink)).length);
    expect(coat[0]!).toBeGreaterThan(300);
    expect(coat[1]!).toBeGreaterThan(100);
    expect(coat[2]!).toBeLessThan(coat[1]! / 4);
    const end = at(FALL.all);
    expect(end.cells.length).toBeGreaterThan(800);
    expect(end.moving).toBe(false);
    expect(at(FALL.all + 5000).cells).toEqual(end.cells);
  });

  it("has him go up as himself where the blow finds him asleep, and leave the earth he lay in on the ground", () => {
    const at = falling(SLEEPS), low = (t: number) => Math.max(...at(t).cells.map(([cell]) => Number(cell.split(":")[1])));
    expect(at(0).stands).toEqual([`${ART}${BEATEN}`]);
    expect(falling()(0).cells).toEqual([]);
    expect(at(0).cells.length).toBeGreaterThan(300);
    expect(low(0)).toBe(low(FALL.all));
  });

  it("leaves his nose and his claws out of the mound, and the room after it has the same mound", () => {
    const { raster: left } = grave("1"), white = (inks: readonly string[]) => inks.filter((ink) => ink !== "" && parseInt(ink.slice(1, 3), 16) > 200).length;
    expect(white(left.pixels)).toBeGreaterThan(30);
    expect(white(left.pixels)).toBeLessThan(white(figure(ART).pixels));
    expect(left.h).toBeLessThan(TALL);
    // No ink in it that the stage does not end with.
    const end = new Set(falling()(FALL.all).cells.map(([, ink]) => ink));
    const inks = new Set(left.pixels.filter(Boolean).map((ink) => parseInt(ink.slice(1), 16)));
    expect([...inks].filter((ink) => !end.has(ink))).toEqual([]);
    expect(inks.size).toBeGreaterThan(8);
  });
});
