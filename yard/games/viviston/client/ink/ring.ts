// The ring round a ship in ink: thin, and drawn behind the ship. A notch for each point of grip that catches it: a fine black line
// while it is open, a broad blue one once a hand holds it, brick red where that grip is about to go. Caught, it is one whole ring.

import { inked, styleA } from "../../look/dress.ts";
import type { Pieces } from "../../fight/types.ts";
import type { Spot } from "../fight/arms-types.ts";
import { type Ring, barred as barredBefore, hullRing as hullRingBefore, ringed as ringedBefore } from "../fight/ring.ts";
import { INKS } from "./inks.ts";

type G = CanvasRenderingContext2D;
const TOP = -Math.PI / 2, WHOLE = 2 * Math.PI, /** Seconds until a ring that shuts is whole. */ SHUTS = 0.24;
const LEAST = 1.5;
const arc = (g: G, at: Spot, r: number, from: number, to: number, wide: number, color: string): void => { if (to <= from) return; g.strokeStyle = color; g.lineWidth = wide; g.beginPath(); g.arc(at.x, at.y, r, TOP + from, TOP + to); g.stroke(); };
/** A line with its rim of paper. */
const line = (g: G, at: Spot, r: number, from: number, to: number, wide: number, color: string): void => { arc(g, at, r, from, to, wide + 3.4, INKS.paper); arc(g, at, r, from, to, wide, color); };

function ringedInk(g: G, at: Spot, r: number, z: number, { pull, lit, grip, will, caught, freed, stays, since }: Ring, opens: () => void): void {
  const step = WHOLE / pull, gap = Math.min(0.07, 0.9 / pull), thin = Math.max(LEAST, 2.1 * z), broad = Math.max(3.4, 6 * z), held = stays === undefined ? pull : Math.min(pull, stays);
  g.save(); opens(); g.lineCap = "butt";
  const whole = caught && !freed ? Math.min(1, since / SHUTS) : 0;
  for (let i = 0; i < pull; i++) {
    const from = i * step + gap, to = (i + 1) * step - gap;
    if (whole > 0 && i < held) continue;
    if ((i < grip && i >= will && (freed || !caught)) || (whole > 0 && i >= held)) line(g, at, r, from, to, broad, INKS.red);
    else if (i < lit) line(g, at, r, from, to, broad, INKS.blue);
    else if (i < will) { line(g, at, r, from, to, broad, INKS.paper); line(g, at, r - broad / 2, from, to, thin, INKS.blue); line(g, at, r + broad / 2, from, to, thin, INKS.blue); }
    else line(g, at, r, from, to, thin, INKS.black);
  }
  if (whole > 0) line(g, at, r, 0, held * step * whole, broad, INKS.blue);
  g.restore();
}
/** The same in the clear line: flat pieces with one even line round each. What is lost of the one at stake is bare paper. */
function hullRingFlat(g: G, at: Spot, r: number, z: number, { many, gone, of, left }: Pieces): void {
  const step = WHOLE / many, gap = 0.075, wide = Math.max(4, 7 * z), edge = Math.max(1.2, 1.5 * z), rim = edge / r;
  g.save(); g.lineCap = "butt";
  for (let i = gone; i < many; i++) {
    const from = i * step + gap, to = (i + 1) * step - gap, at_ = i === gone && left > 0; line(g, at, r, from, to, wide, INKS.black);
    arc(g, at, r, from + rim, to - rim, wide - 2 * edge, at_ ? INKS.paper : INKS.grey); if (at_) arc(g, at, r, from + rim + (to - from - 2 * rim) * (1 - left / of), to - rim, wide - 2 * edge, INKS.black);
  }
  g.restore();
}
/** Its hull, piece by piece: hatched strokes inside the ring, the one at stake whole, and as much of it as is left. */
function hullRingInk(g: G, at: Spot, r: number, z: number, { many, gone, of, left }: Pieces): void {
  const step = WHOLE / many, gap = 0.075, wide = Math.max(3.4, 7 * z);
  g.save(); g.lineCap = "butt";
  for (let i = gone; i < many; i++) { const from = i * step + gap, to = (i + 1) * step - gap; line(g, at, r, from, to, wide, INKS.black); arc(g, at, r, from + 0.012, to - 0.012, wide - 2.4 * z, i === gone && left > 0 ? INKS.paper : INKS.grey); if (i === gone && left > 0) arc(g, at, r, from + 0.012 + (to - from) * (1 - left / of), to - 0.012, wide - 2.4 * z, INKS.black); }
  g.restore();
}
/** Nobody can hold it for as long as another ship guards it: two lines with rungs run round it, and come apart into its notches as they give way. */
function barredInk(g: G, at: Spot, r: number, z: number, notches: number, open: number, opens: () => void): void {
  if (open >= 1) return;
  const step = WHOLE / notches, gap = open === 0 ? 0 : step * (0.06 + 0.3 * open), far = r + 16 * z * open, thin = Math.max(LEAST, 2.1 * z), half = Math.max(3, 5 * z);
  g.save(); opens(); g.lineCap = "butt"; g.globalAlpha *= 1 - open * open;
  for (let i = 0; i < (open === 0 ? 1 : notches); i++) {
    const from = open === 0 ? 0 : i * step + gap, to = open === 0 ? WHOLE : (i + 1) * step - gap;
    arc(g, at, far, from, to, 2 * half + 4, INKS.paper); for (const way of [-1, 1]) arc(g, at, far + way * half, from, to, thin, INKS.black);
    // In the clear line it is a flat band between its two lines.
    if (styleA) { arc(g, at, far, from, to, 2 * half - thin, INKS.grey); continue; }
    const rung = 7 * z / far; for (let a = from + rung; a < to; a += 2 * rung) { const c = Math.cos(TOP + a), s = Math.sin(TOP + a); g.strokeStyle = INKS.black; g.lineWidth = Math.max(1, 1.4 * z); g.beginPath(); g.moveTo(at.x + c * (far - half), at.y + s * (far - half)); g.lineTo(at.x + Math.cos(TOP + a + rung) * (far + half), at.y + Math.sin(TOP + a + rung) * (far + half)); g.stroke(); }
  }
  g.restore();
}
export const ringed = inked ? ringedInk : ringedBefore, hullRing = styleA ? hullRingFlat : inked ? hullRingInk : hullRingBefore, barred = inked ? barredInk : barredBefore;
