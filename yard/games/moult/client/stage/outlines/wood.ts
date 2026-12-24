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

export const WOOD: Readonly<Record<string, Draw>> = { dor };
