// Act 1, Hanger Wood: those of it that are not painted yet, each as the plain dark outline of what it is.

import type { Draw, Pen } from "./pen.ts";

/** A digger's leg, toothed along the shin, from the body by its knee to the ground. */
const digs = (p: Pen, x: number, y: number, kx: number, ky: number, fx: number, fy: number, k = 1): void => {
  p.limb(x, y, 10 * k, kx, ky, 8.4 * k);
  p.limb(kx, ky, 8 * k, fx, fy, 5.4 * k);
  const l = Math.hypot(fx - kx, fy - ky), ux = (fx - kx) / l, uy = (fy - ky) / l;
  for (const t of [0.35, 0.6, 0.85]) {
    const at: readonly [number, number] = [kx + ux * l * t, ky + uy * l * t];
    p.plate(at[0] - ux * 3 * k, at[1] - uy * 3 * k, at[0] + uy * 8 * k + ux * 4 * k, at[1] - ux * 8 * k + uy * 4 * k, at[0] + ux * 3 * k, at[1] + uy * 3 * k);
  }
};
/** A dung beetle up on its hind legs, its rake of a head down and its arms before it, where the ball is. */
const dor: Draw = (p) => {
  digs(p, -14, 62, -40, 74, -58, 50, 0.9);
  p.limb(2, 34, 9, -14, 22, 7, -8, 4, 4.6, -18, 0, 2.4);
  p.limb(34, 26, 10, 50, 22, 8, 44, 4, 5, 34, 0, 2.6);
  p.mass(-8, 74, 6, 92, 28, 92, 48, 74, 56, 48, 50, 24, 34, 12, 14, 14, -2, 32, -12, 54);
  p.gap(() => { p.whip(8, 90, 1, 34, 72, 1.1, 42, 46, 1.1, 34, 14, 0.9); p.whip(0, 82, 0.9, 22, 64, 1, 28, 42, 1, 22, 14, 0.8); p.whip(20, 92, 0.9, 46, 70, 1, 51, 46, 1, 44, 20, 0.8); });
  p.over(() => p.mass(-30, 72, -26, 88, -12, 97, 4, 94, 8, 82, 0, 66, -14, 58, -26, 60));
  p.over(() => p.mass(-28, 82, -36, 84, -46, 78, -46, 78, -47, 73, -47, 73, -53, 72, -53, 72, -51, 66, -51, 66, -55, 62, -55, 62, -49, 58, -38, 56, -28, 62, -24, 72));
  p.gap(() => p.round(-36, 74, 1.9));
  p.whip(-36, 82, 1.8, -44, 92, 1.6, -52, 92, 1.6);
  for (const y of [96, 92, 88]) p.limb(-51, 92, 2, -60, y + (y - 92) * 0.4, 2.6);
  p.over(() => digs(p, -8, 56, -36, 50, -56, 28));
  p.over(() => { p.limb(12, 26, 11, -4, 16, 8.4); p.limb(-4, 16, 8, 10, 3, 5, -2, 0, 2.6); });
};

/** The middle of each of a centipede's fifteen rings, from its neck to its tail: the front of it is up, looking at her. */
const RINGS: readonly (readonly [number, number])[] = [[-30, 114], [-31, 100], [-30, 86], [-27, 72], [-21, 59], [-12, 47], [0, 38], [14, 31], [30, 27], [46, 27], [62, 30], [75, 38], [83, 50], [85, 64], [80, 77]];
/** Which pair comes off as the first, the second and so on: from here and there, as they are hit. */
const FALLS = [9, 3, 12, 6, 1, 10, 4, 14, 7, 2, 11, 5, 13, 0, 8];
/** Forty-legs with so many of its fifteen pairs; on the last few its belly comes down. */
const fortyLegs = (pairs: number): Draw => (p) => p.put(0, -11 * Math.max(0, 1 - pairs / 4), 1, () => {
  const gone = new Set(FALLS.slice(0, RINGS.length - pairs));
  const rings = RINGS.map(([x, y], i) => {
    const a = RINGS[Math.max(0, i - 1)]!, b = RINGS[Math.min(RINGS.length - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { x, y, tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l, i };
  });
  // Out from its belly, on by the leg's own step, and to the ground where that is near.
  const leg = ({ x, y, tx, ty, i }: (typeof rings)[number], far: boolean): void => {
    const bx = ty, by = -tx, step = Math.sin(i * 1.9 + (far ? 2.4 : 0)) * 6, s = far ? 7 : 0, k = far ? 0.85 : 1;
    const at = (out: number, on: number): readonly [number, number] => [x + bx * out + tx * (on + s), y + by * out + ty * (on + s)];
    if (gone.has(i)) { const [u, v] = at(11, 0); p.limb(x + tx * s, y + ty * s, 5 * k, u, v, 4.4 * k); return; }
    const [kx, ky] = at(12, -7 - step * 0.4), [fx, fy] = at(27, step), foot = y < 48 && ty > -0.8 && ty < 0.7 ? 0 : fy;
    p.limb(x + tx * s, y + ty * s, 5.4 * k, kx, ky, 4.8 * k, fx, foot, 1.8 * k);
  };
  for (const r of rings) leg(r, true);
  // The last legs are as long as feelers, and stand up behind it.
  p.whip(76, 83, 4, 78, 100, 3, 92, 114, 1.4);
  p.whip(81, 82, 4, 92, 95, 3, 108, 99, 1.4);
  for (const r of [...rings].reverse()) p.over(() => p.round(r.x, r.y, 9.4, 7.8, Math.atan2(r.ty, r.tx)), 0.9);
  for (const r of rings) p.over(() => leg(r, false), 0.8);
  p.put(11, 29, 1, () => {
    p.whip(-44, 98, 2.6, -62, 116, 2.2, -88, 116, 1.8, -104, 100, 1);
    p.whip(-40, 100, 2.6, -48, 122, 2.2, -70, 132, 1.8, -92, 128, 1);
    p.over(() => p.mass(-32, 92, -34, 102, -46, 104, -58, 99, -63, 91, -56, 86, -42, 84));
    p.gap(() => p.round(-52, 96, 1.8));
    // Its fangs, one pair of legs too, and the one that is never taken.
    p.over(() => { p.limb(-46, 86, 7, -60, 82, 5.4, -69, 88, 1.4); p.limb(-40, 84, 7, -52, 74, 5.4, -63, 76, 1.4); }, 0.8);
  });
});

export const WOOD: Readonly<Record<string, Draw>> = { dor, "forty-legs": fortyLegs(RINGS.length), ...Object.fromEntries(RINGS.map((_, n) => [`forty-legs/${n}`, fortyLegs(n)])) };
