// An edge goes into her: the wound that lay there dark tears open, and blood comes out of it the way the weapon came in. All of it goes by the blow: one of 3 is a crack that opens slowly and a few drops,
// one of 23 is open at once, farther than it stays, and gushes twice more (asked for so, 2026-12-24).
import type { Spot } from "./arms-types.ts";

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
/** What it is painted in: its edge, itself, and the light on it. */
const EDGE = "#3d0512", BLOOD = "#b9132b", SHINES = "#f0566a";
/** Nothing falls out here: they are drops with a tail while they are quick, slow down, get round, and drift till they are gone. What hangs together has one edge round all of it. */
export function gush(g: CanvasRenderingContext2D, { x, y, way, n, seed }: Gush, t: number, z: number): void {
  const k = hard(n), many = drops(n), to = Math.atan2(way.y, way.x), any = (i: number, by: number): number => { const s = Math.sin(seed + i * by) * 43758.5453; return s - Math.floor(s); }, all: { readonly x: number; readonly y: number; readonly r: number; readonly at: number; readonly tail: number }[] = [];
  for (let i = 0; i < many; i++) {
    const a = any(i, 12.9898), b = any(i, 78.233), c = any(i, 37.719), share = i / many, late = k < 0.55 ? 0 : share < 0.6 ? 0 : share < 0.82 ? 0.16 : 0.34, s = t - late - 0.05 * c, ends = (0.55 + 0.45 * b) * (lasts(n) - late); if (s <= 0 || s >= ends) continue;
    // Most of it comes out again the way the weapon came, and some of it to all sides.
    const at = to + (a - 0.5) * (i % 5 === 0 ? 5 : 1.2 + 0.5 * k), fast = (130 + 1000 * k) * (0.2 + 0.8 * b * b) * z, slows = Math.exp(-4.6 * s), far = (fast / 4.6) * (1 - slows) + 9 * s * z, r = (1.5 + 1.9 * c + 5 * k * a * c * c) * z * (1 - (s / ends) ** 4);
    all.push({ x: x + Math.cos(at) * far, y: y + Math.sin(at) * far, r, at, tail: Math.min(4.5 * r, 0.05 * fast * slows) });
  }
  const paints = (tone: string, wider: number): void => { g.fillStyle = tone; g.beginPath(); for (const q of all) { const r = q.r + wider, back = r + q.tail + wider; g.moveTo(q.x - Math.cos(q.at) * back, q.y - Math.sin(q.at) * back); g.arc(q.x, q.y, r, q.at - 1.9, q.at + 1.9); g.closePath(); } g.fill(); };
  g.save(); paints(EDGE, 1.5 * z); paints(BLOOD, 0); g.fillStyle = SHINES; g.beginPath(); for (const q of all) if (q.r > 2 * z) { const px = q.x - 0.32 * q.r, py = q.y - 0.38 * q.r, r = 0.2 * q.r; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } g.fill(); g.restore();
}
