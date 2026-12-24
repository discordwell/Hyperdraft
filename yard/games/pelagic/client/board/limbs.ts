// The line an arm lies along as it goes down a strike's way: from where it hangs on its body, the way it points there, over
// in one soft bend onto the way that was shown, and along that to the head of the blow. Numbers only, in the stage's units.

import type { Pt, Way } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth } from "./measure.ts";

/** How an arm is out now: down which way and how far; `sway` how much of a whip is in it, `sag` how slack it hangs as it comes home, 0 to 1; `wide` how broad the strike is. */
export type Out = { readonly way: Way; readonly tip: number; readonly sway: number; readonly sag: number; readonly wide: number; readonly clock: number };

/** How many pieces a line is laid in. */
export const PIECES = 44;
/** What of an arm lies on whoever it has met. */
const LAPS = 26;
/** From where on the way an arm lies on it: as far on as the bend down to it needs, so that it never sets out backwards. */
function joins(root: Pt, way: Way): number {
  let s = 0;
  while (s < way.len * 0.6) {
    const p = along(way, s);
    if (root.x - p.x >= clamp(1.6 * Math.abs(p.y - root.y) + 60, 100, 320)) return s;
    s += 12;
  }
  return s;
}
/** A place of an arm: `z` how near it is. */
type Near = Pt & { readonly z: number };
const evenly = (pts: readonly Near[], n: number): Near[] => {
  const far = [0];
  for (let i = 1; i < pts.length; i++) far.push(far[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y, pts[i]!.z - pts[i - 1]!.z));
  const all = far.at(-1)!;
  let i = 1;
  return Array.from({ length: n + 1 }, (_, k) => {
    const s = (k / n) * all;
    while (i < pts.length - 1 && far[i]! < s) i++;
    const u = far[i]! === far[i - 1]! ? 0 : (s - far[i - 1]!) / (far[i]! - far[i - 1]!);
    return { x: lerp(pts[i - 1]!.x, pts[i]!.x, u), y: lerp(pts[i - 1]!.y, pts[i]!.y, u), z: lerp(pts[i - 1]!.z, pts[i]!.z, u) };
  });
};

/** The line of an arm that hangs along `rest` when it is in, root first. `side`: which side of the way it keeps to, where several go together. */
export function limbLine(rest: readonly Near[], o: Out, side = 0): Near[] {
  const home = evenly(rest, PIECES);
  const root = home[0]!;
  const from = joins(root, o.way);
  const out = clamp(o.tip / Math.max(1, from));
  const tip = Math.max(from, Math.min(o.way.len, o.tip)) + LAPS * smooth(from, from + 200, o.tip);
  const J = along(o.way, from);
  const far = Math.hypot(J.x - root.x, J.y - root.y);
  // It sets out the way it hangs, less so the more that is away from where it goes.
  const q = home[4]!;
  const d = Math.hypot(q.x - root.x, q.y - root.y) || 1;
  const [hx, hy] = [(q.x - root.x) / d, (q.y - root.y) / d];
  const lead = far * lerp(0.5, 1.1, clamp(0.5 + 0.5 * ((hx * (J.x - root.x) + hy * (J.y - root.y)) / (far || 1))));
  const pts: Near[] = [];
  const { z } = root;
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const [a, b, c, e] = [2 * t ** 3 - 3 * t * t + 1, t ** 3 - 2 * t * t + t, -2 * t ** 3 + 3 * t * t, t ** 3 - t * t];
    pts.push({ x: a * root.x + b * hx * lead + c * J.x + e * J.dx * far * 1.1, y: a * root.y + b * hy * lead + c * J.y + e * J.dy * far * 1.1, z });
  }
  for (let s = from + 14; s < tip; s += 14) {
    const p = along(o.way, s);
    pts.push({ x: p.x + p.dx * Math.max(0, s - o.way.len), y: p.y + p.dy * Math.max(0, s - o.way.len), z });
  }
  const end = along(o.way, tip);
  if (tip > from) pts.push({ x: end.x + end.dx * Math.max(0, tip - o.way.len), y: end.y + end.dy * Math.max(0, tip - o.way.len), z });
  const line = evenly(pts, PIECES);
  const all = far + tip - from;
  return line.map((p, i) => {
    const u = i / PIECES;
    const [a, b] = [line[Math.max(0, i - 1)]!, line[Math.min(PIECES, i + 1)]!];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    // A wave that runs down it to its end, and none at its root; and where several go, each a little beside the next till they meet.
    const w = o.sway * 15 * u * (1 - 0.55 * u) * 1.8 * Math.sin((u * all) / 105 * TAU * 0.5 - o.clock * 19 + side * 2.1) * smooth(0, 0.3, u) + side * 15 * Math.sin(Math.PI * clamp(u * 1.02)) * smooth(0, 0.4, u);
    const at = { x: p.x - ((b.y - a.y) / l) * w, y: p.y + ((b.x - a.x) / l) * w + o.sag * Math.min(70, all * 0.14) * Math.sin(Math.PI * u) };
    const h = home[i]!;
    const k = smooth(0, 1, out);
    return { x: lerp(h.x, at.x, k), y: lerp(h.y, at.y, k), z: lerp(h.z, z, k) };
  });
}
