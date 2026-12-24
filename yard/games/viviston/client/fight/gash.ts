// An edge goes into her: the wound that lay there dark tears open, and blood comes out of it the way the weapon came in. All of it goes by the blow: one of 3 is a crack that opens slowly and a few drops,
// one of 23 is open at once, farther than it stays, and gushes twice more (asked for so, 2026-12-24).
import type { Spot } from "./arms-types.ts";
import { OWED } from "./ink.ts";

/** From here on nothing of it grows any more. */
const MOST = 23;
const clamp = (x: number): number => Math.max(0, Math.min(1, x));
/** 0 for the smallest, 1 for the largest. */
const hard = (n: number): number => clamp((n - 2) / (MOST - 2));
/** Seconds until it is as far open as it stays. */
export const SETTLES = 0.6;
/** Seconds after the blow at which its number is there: the wound is seen first, for the number stands half over it. */
export const told = (n: number): number => 0.1 + 0.12 * hard(n);

/** How far open a wound is, `t` seconds after a blow of `n` that opens it from `from` to `to`. */
export function gashAt(t: number, from: number, to: number, n: number): number {
  if (t <= 0) return from; if (t >= SETTLES) return to;
  const k = hard(n), takes = 0.2 - 0.13 * k, rises = 1 - (1 - clamp(t / takes)) ** 3, back = 1 - clamp((t - takes) / (SETTLES - takes));
  return from + (to - from) * rises + 0.9 * k ** 2 * rises * back ** 2;
}

/** `way`: out of her, as long as 1. */
export type Gush = { readonly x: number; readonly y: number; readonly way: Spot; readonly n: number; readonly seed: number };
/** Seconds for which something of it is seen. */
export const lasts = (n: number): number => 0.9 + 0.9 * hard(n);
/** How many drops there are. */
export const drops = (n: number): number => 3 + Math.round(46 * hard(n) ** 1.2);
/** Nothing falls out here: they are round, long while they are quick, slow down, and drift till they are gone. */
export function gush(g: CanvasRenderingContext2D, { x, y, way, n, seed }: Gush, t: number, z: number): void {
  const k = hard(n), many = drops(n), to = Math.atan2(way.y, way.x), any = (i: number, by: number): number => { const s = Math.sin(seed + i * by) * 43758.5453; return s - Math.floor(s); };
  g.save(); g.lineCap = "round";
  for (let i = 0; i < many; i++) {
    const a = any(i, 12.9898), b = any(i, 78.233), c = any(i, 37.719), share = i / many, late = k < 0.55 ? 0 : share < 0.6 ? 0 : share < 0.82 ? 0.16 : 0.34, s = t - late - 0.05 * c, ends = (0.55 + 0.45 * b) * (lasts(n) - late); if (s <= 0 || s >= ends) continue;
    // Most of it comes out again the way the weapon came, and some of it to all sides.
    const at = to + (a - 0.5) * (i % 5 === 0 ? 5 : 1.2 + 0.5 * k), fast = (130 + 1000 * k) * (0.2 + 0.8 * b * b) * z, slows = Math.exp(-4.6 * s), far = (fast / 4.6) * (1 - slows) + 9 * s * z, long = Math.min(20 * z, 0.03 * fast * slows), r = (1.7 + 2.2 * c + 5.5 * k * a * c) * z * (1 - (s / ends) ** 4);
    const px = x + Math.cos(at) * far, py = y + Math.sin(at) * far; g.strokeStyle = "#cf1230"; g.lineWidth = 2 * r; g.beginPath(); g.moveTo(px - Math.cos(at) * long, py - Math.sin(at) * long); g.lineTo(px + 0.01, py); g.stroke();
    if (r > 2.2 * z) { g.fillStyle = OWED; g.beginPath(); g.arc(px - 0.3 * r, py - 0.35 * r, 0.24 * r, 0, 7); g.fill(); }
  }
  g.restore();
}
