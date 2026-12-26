// The way of a blow in ink: one stroke of the brush from the ship to what it will strike, thin where it sets out and broad where it
// lands, a little uneven, with a rim of paper. A cut is one stroke; a blunt blow is two beside each other; a missile leaves dashes.

import type { Spot } from "../fight/arms-types.ts";
import { styleA } from "../../look/dress.ts";
import { INKS } from "./inks.ts";

type G = CanvasRenderingContext2D;
export type Way = { readonly wide: number; readonly alpha: number; readonly flies: boolean; /** She makes a ship strike another. */ readonly hers: boolean; readonly blunt: boolean; /** It is pointed at. */ readonly lit: boolean; readonly z: number };
/** How far the hand strays from the straight line at this part of the way: the same for the same line. */
const strays = (seed: number, q: number): number => /* in the clear line it is straight */ styleA ? 0 : Math.sin(q * 5.1 + seed) * 0.6 + Math.sin(q * 11.7 + 2.3 * seed) * 0.4;

function brush(g: G, a: Spot, b: Spot, from: number, to: number, wide: number, grow: number, off = 0): void {
  const long = Math.hypot(b.x - a.x, b.y - a.y) || 1, x = (b.x - a.x) / long, y = (b.y - a.y) / long, n = Math.max(2, Math.round((long * (to - from)) / 26)), seed = (a.x * 0.013 + b.x * 0.029) % 6.28;
  const at = (q: number, side: number): Spot => { const w = (wide * (styleA ? 0.66 + 0.34 * q : 0.34 + 0.66 * q)) / 2 + grow, far = strays(seed, q) * Math.min(1.7, long / 160) + side * w + off; return { x: a.x + x * long * q - y * far, y: a.y + y * long * q + x * far }; };
  g.beginPath();
  for (let i = 0; i <= n; i++) { const p = at(from + ((to - from) * i) / n, 1); if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y); }
  for (let i = n; i >= 0; i--) { const p = at(from + ((to - from) * i) / n, -1); g.lineTo(p.x, p.y); }
  g.closePath(); g.fill();
}
export function stroke(g: G, a: Spot, b: Spot, { wide, alpha, flies, hers, blunt, lit, z }: Way): void {
  const long = Math.hypot(b.x - a.x, b.y - a.y); if (long < 4) return;
  const w = Math.max(3.4, wide * (lit ? 1.35 : 1)), dash = 15 * z, parts: (readonly [number, number])[] = [];
  if (flies) for (let s = 0; s < long; s += 2 * dash) parts.push([s / long, Math.min(1, (s + dash) / long)]); else parts.push([0, 1]);
  const lanes = blunt ? [-0.75 * w, 0.75 * w] : [0];
  g.save(); g.globalAlpha = Math.min(1, alpha * 1.7);
  for (const [ink, grow] of [[INKS.paper, 1.5], [hers ? INKS.blue : INKS.red, 0]] as const) { g.fillStyle = ink; for (const [from, to] of parts) for (const off of lanes) brush(g, a, b, from, to, blunt ? 0.7 * w : w, grow, off); }
  g.restore();
}
