// The skin's inks as a shader reads them, and the noise every fire is drawn from.

import { Texture } from "pixi.js";

/** An ink's red, green and blue, 0 to 1. */
export const shares = (ink: string): readonly [number, number, number] => {
  const n = Number.parseInt(ink.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
/** An ink as a constant of a shader. */
export const vec3 = (ink: string): string => `vec3(${shares(ink).map((v) => v.toFixed(4)).join(", ")})`;

const SIZE = 128;

/** Smooth noise that meets itself at its edges, `cells` to a side, drawn from a seed. */
function field(cells: number, seed: number): (x: number, y: number) => number {
  let s = seed;
  const at = Float32Array.from({ length: cells * cells }, () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return ((s >>> 8) & 0xffff) / 0xffff;
  });
  const smooth = (u: number): number => u * u * (3 - 2 * u);
  return (x, y) => {
    const fx = (x / SIZE) * cells;
    const fy = (y / SIZE) * cells;
    const x0 = Math.floor(fx) % cells;
    const y0 = Math.floor(fy) % cells;
    const u = smooth(fx - Math.floor(fx));
    const v = smooth(fy - Math.floor(fy));
    const p = (i: number, j: number): number => at[((y0 + j) % cells) * cells + ((x0 + i) % cells)]!;
    return (p(0, 0) * (1 - u) + p(1, 0) * u) * (1 - v) + (p(0, 1) * (1 - u) + p(1, 1) * u) * v;
  };
}

/** A tile of noise: red the large, green the small, blue spots. Made once a stage. */
export function noise(): Texture {
  const c = document.createElement("canvas");
  c.width = SIZE;
  c.height = SIZE;
  const g = c.getContext("2d");
  if (g !== null) {
    const large = field(8, 71);
    const small = field(16, 904);
    const spots = [field(6, 33), field(14, 57), field(30, 12)] as const;
    const d = g.createImageData(SIZE, SIZE);
    for (let y = 0, i = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++, i += 4) {
        d.data[i] = 255 * large(x, y);
        d.data[i + 1] = 255 * small(x, y);
        d.data[i + 2] = 255 * (0.5 * spots[0](x, y) + 0.32 * spots[1](x, y) + 0.18 * spots[2](x, y));
        d.data[i + 3] = 255;
      }
    g.putImageData(d, 0, 0);
  }
  const t = Texture.from(c);
  t.source.style.addressMode = "repeat";
  t.source.style.scaleMode = "linear";
  return t;
}
