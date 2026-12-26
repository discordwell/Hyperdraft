// A container that turns freely: its long side is the painted one, its doors are made out of that, and each side that is seen is lit by how it stands to the light, which comes from the upper left (asked for so, 2026-12-23).
import type { Painting } from './softly.ts';
type P3 = readonly [x: number, y: number, z: number];
/** How it is turned: about the line from above to below, then about the line across, then on the glass, in radians. */
export type Turned = { readonly yaw: number; readonly pitch: number; readonly roll: number };
export type Crate = { readonly side: Painting; readonly doors: HTMLCanvasElement };

/** The painted side is so large, in dots, and from its front to its back it is so deep. */
const SIDE = { w: 378, h: 165 }, DEEP = 0.95 * SIDE.h;
const LIGHT: P3 = [-0.48, -0.70, 0.53];
/** How light a side is that is turned away from the light, and how much the light adds. */
const LEAST = 0.30, MORE = 0.86;

/** Its end: the two posts of the painted side, and between them two leaves with their rods. */
export function crateOf(side: Painting): Crate {
  const w = Math.round(DEEP), { h } = SIDE, POST = 30, FLAT = 40, doors = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = doors.getContext('2d')!;
  g.drawImage(side, FLAT, 0, 5, h, POST - 1, 0, w - 2 * POST + 2, h); g.drawImage(side, 0, 0, POST, h, 0, 0, POST, h); g.drawImage(side, SIDE.w - POST, 0, POST, h, w - POST, 0, POST, h);
  const line = (x: number, wide: number, ink: string): void => { g.fillStyle = ink; g.fillRect(x, 20, wide, h - 40); };
  line(w / 2 - 1, 2.4, 'rgba(10,3,14,.62)'); for (const x of [0.29, 0.41, 0.59, 0.71]) { line(w * x - 1.4, 3.4, 'rgba(10,3,14,.42)'); line(w * x - 1.8, 1.6, 'rgba(255,240,224,.34)'); }
  return { side, doors };
}

const spun = ({ yaw, pitch, roll }: Turned): ((p: P3) => P3) => {
  const [a, b, c, d, e, f] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  return ([x, y, z]) => { const x1 = x * a + z * b, z1 = z * a - x * b, y2 = y * c - z1 * d, z2 = y * d + z1 * c; return [x1 * e - y2 * f, x1 * f + y2 * e, z2]; };
};
/** Its six sides: which way each looks, the corner its picture begins in, and the two edges of it from there. */
const [X, Y, Z] = [SIDE.w / 2, SIDE.h / 2, DEEP / 2];
const SIDES: readonly { readonly out: P3; readonly from: P3; readonly along: P3; readonly down: P3; readonly doors: boolean }[] = [
  { out: [0, 0, 1], from: [-X, -Y, Z], along: [2 * X, 0, 0], down: [0, 2 * Y, 0], doors: false }, { out: [0, 0, -1], from: [X, -Y, -Z], along: [-2 * X, 0, 0], down: [0, 2 * Y, 0], doors: false },
  { out: [1, 0, 0], from: [X, -Y, Z], along: [0, 0, -2 * Z], down: [0, 2 * Y, 0], doors: true }, { out: [-1, 0, 0], from: [-X, -Y, -Z], along: [0, 0, 2 * Z], down: [0, 2 * Y, 0], doors: true },
  { out: [0, -1, 0], from: [-X, -Y, -Z], along: [2 * X, 0, 0], down: [0, 0, 2 * Z], doors: false }, { out: [0, 1, 0], from: [-X, Y, Z], along: [2 * X, 0, 0], down: [0, 0, -2 * Z], doors: false },
];
/** How one stands that has been set down, seen a little from above and from its doors on; and from its middle to that of the next one behind it and of the one on top of it, in its lengths. */
export const STANDS: Turned = { yaw: 0.4, pitch: -0.17, roll: 0 };
export const [NEXT, UPON] = ([[1.03 * SIDE.w, 0, 0], [0, -1.01 * SIDE.h, 0]] as const).map((p) => { const [x, y] = spun(STANDS)(p); return { x: x / SIDE.w, y: y / SIDE.w }; }) as [{ readonly x: number; readonly y: number }, { readonly x: number; readonly y: number }];
/** Its middle at `x`, `y`, `long` from end to end when it lies across. `lit`: 0 as it is painted, 1 by the light. `dark`: how much of its light is gone. */
export function paintCrate(g: CanvasRenderingContext2D, crate: Crate, x: number, y: number, long: number, turned: Turned, lit = 1, dark = 0): void {
  const by = spun(turned), k = long / SIDE.w;
  for (const { out, from, along, down, doors } of SIDES) {
    const n = by(out); if (n[2] < 0.012) continue; const [fx, fy] = by(from), [ax, ay] = by(along), [dx, dy] = by(down), im = doors ? crate.doors : crate.side, w = im.width, h = im.height;
    g.save(); g.transform((ax * k) / w, (ay * k) / w, (dx * k) / h, (dy * k) / h, x + fx * k, y + fy * k); g.drawImage(im, 0, 0);
    const light = LEAST + MORE * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]), shade = 1 - (1 - dark) * (1 - lit * (1 - Math.min(1, light))); if (shade > 0.004) { g.fillStyle = `rgba(13,3,16,${shade.toFixed(3)})`; g.fillRect(0, 0, w, h); } g.restore();
  }
}
