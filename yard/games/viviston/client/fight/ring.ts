// The ring round a ship and the number on it are the sign of how much grip catches it: a notch for each, filled as hands take hold (the owner's choice, asked for so, 2026-12-23).
// As the last is filled a bright run goes once round it, and behind that it is closed, in the colour of what is hers.

import type { Spot } from "./arms-types.ts";
import type { Pieces } from "../../fight/types.ts";
import { C } from "./ink.ts";

/** Seconds: until the notches that were still open are filled, for the run round it, and until its glow is gone. */
const FILLS = 0.2, RUNS = 0.45, GLOWS = 0.4;
const TOP = -Math.PI / 2, WHOLE = 2 * Math.PI, WHITE = "#fffaf0", OPEN = "rgba(235,228,216,.34)", DARK = "rgba(4,6,10,.62)", SHADE = "rgba(4,6,10,.5)";

export type Ring = {
  /** Its notches, those that are filled by now, those that hands hold, and those they will hold with what is dragged. */
  readonly pull: number; readonly lit: number; readonly grip: number; readonly will: number;
  readonly caught: boolean; /** What is dragged would set it free. */ readonly freed: boolean;
  /** So many of them are still held next turn; undefined: all. */
  readonly stays: number | undefined;
  /** Seconds since it was caught. */ readonly since: number;
  readonly warn: string;
};

export function ringed(t: CanvasRenderingContext2D, at: Spot, r: number, z: number, { pull, lit, grip, will, caught, freed, stays, since, warn }: Ring, /** Takes out of it where words and signs stand. */ opens: () => void): void {
  const step = WHOLE / pull, gap = Math.min(0.06, 0.9 / pull), line = (from: number, to: number, wide: number, color: string, off = 0): void => { if (to <= from) return; t.strokeStyle = color; t.lineWidth = wide * z; t.beginPath(); t.arc(at.x, at.y, r + off * z, TOP + from, TOP + to); t.stroke(); };
  const notch = (i: number, wide: number, color: string): void => { line(i * step + gap, (i + 1) * step - gap, wide + 4, DARK); line(i * step + gap, (i + 1) * step - gap, wide, color); };
  const filled = caught ? Math.max(lit, (pull * since) / FILLS) : lit, run = caught && !freed ? Math.max(0, Math.min(1, (since - FILLS) / RUNS)) : 0, held = stays === undefined ? pull : Math.min(pull, stays), closed = run * WHOLE, to = Math.min(closed, held * step), glow = run === 0 ? 0 : run < 1 ? 1 : Math.max(0, 1 - (since - FILLS - RUNS) / GLOWS);
  t.save(); t.lineCap = "butt";
  // Its light lies under the words and signs, and only the line itself stops for them: cut off with it, the light had a black box round each. It is the shadow of a line that is drawn outside the page.
  if (glow > 0) { const off = 20_000; t.save(); t.translate(-off, 0); t.shadowColor = C.lamp; t.shadowBlur = 24 * z * glow; t.shadowOffsetX = off * t.getTransform().a; line(0, to, 12, C.lamp); t.restore(); }
  opens();
  const fills = caught ? since < FILLS : filled < Math.min(pull, grip);
  for (let i = 0; i < pull; i++) {
    if (run > 0 && (i + 1) * step <= closed + 1e-6 && i < held) continue;
    if (i < grip && i >= will && (freed || !caught)) notch(i, 10, warn);
    else if (run === 1 && i >= held) notch(i, 10, warn);
    else if (i < filled) { const fresh = fills && i >= filled - 1.5; notch(i, fresh ? 16 : 10, fresh ? WHITE : C.flesh); }
    // What the hand that is dragged would fill.
    else if (i < will) { t.save(); t.globalAlpha *= 0.5; notch(i, 10, C.flesh); t.restore(); }
    // Before pale stone an open one was lost: a shade lies on both sides of it.
    else { for (const side of [-1, 1]) line(i * step + gap, (i + 1) * step - gap, 1.8, SHADE, side * 3.15); line(i * step + gap, (i + 1) * step - gap, 4.5, OPEN); }
  }
  if (run > 0) {
    line(0, to, 13, DARK); line(0, to, 9 + 5 * (run < 1 ? 0 : glow), C.lamp);
    if (run < 1) line(Math.max(0, closed - 0.7), closed, 17, WHITE); else if (glow > 0) { t.globalAlpha *= glow; line(0, to, 9, WHITE); }
  }
  t.restore();
}

/** What its hull is built of, for a ship that comes apart one piece a turn: a plate for each round it, inside the notches. One that is gone is a gap; the one at stake is lit, and as much of it as is left. Once this turn has taken one, none is lit until the next (asked for so, 2026-12-24). */
export function hullRing(t: CanvasRenderingContext2D, at: Spot, r: number, z: number, { many, gone, of, left }: Pieces): void {
  const step = WHOLE / many, gap = 0.075, plate = (i: number, part: number, wide: number, color: string): void => { const from = TOP + i * step + gap, long = step - 2 * gap; t.strokeStyle = color; t.lineWidth = wide * z; t.beginPath(); t.arc(at.x, at.y, r, from + long * (1 - part), from + long); t.stroke(); };
  // It does not stop for words and signs, as the notches do: on a phone they stand on it, and a plate that was cut in two was counted as two.
  t.save(); t.lineCap = "butt";
  for (let i = gone; i < many; i++) { plate(i, 1, 13, DARK); plate(i, 1, 9, left === 0 ? "#4b4854" : i === gone ? "#5d5a66" : "#8b91a0"); }
  if (left > 0) { t.shadowColor = PIECE; t.shadowBlur = 12 * z; plate(gone, left / of, 9, "#fff1cf"); }
  t.restore();
}
/** Beside the number of a ship in pieces: a mark for each piece it still has, and an empty one for each that is gone. The number is one piece, and was taken for the whole ship (found 2026-12-26). `x`: where they begin. */
export function pieceMarks(t: CanvasRenderingContext2D, x: number, y: number, k: number, { many, gone, left }: Pieces): void {
  const w = 7 * k, h = 12 * k, step = 10.5 * k; t.save(); t.shadowColor = "#0d0310"; t.shadowBlur = 5 * k;
  for (let i = 0; i < many; i++) { const at = x + i * step, is = i >= gone; t.beginPath(); t.roundRect(at, y - h / 2, w, h, 1.6 * k); if (is) { t.fillStyle = i === gone && left > 0 ? "#fff1cf" : "#c3b8c4"; t.fill(); } else { t.strokeStyle = "rgb(195 184 196 / .55)"; t.lineWidth = 1.2 * k; t.stroke(); } }
  t.restore();
}
/** The light of the piece at stake. */
const PIECE = "rgb(255,214,138)";

/** Seconds after the guard is caught: until the bar gives way, and until it is gone; and how soon it shuts again. */
const WAITS = 0.35, GIVES = 0.5, SHUTS = 0.2;
/** How far the bar on the ring of a ship that another one guards has given way: 0 shut, 1 gone. `since`: since it is as it is now. */
export const gives = (shut: boolean, since: number): number => (shut ? Math.max(0, 1 - since / SHUTS) : Math.max(0, Math.min(1, (since - WAITS) / GIVES)));
/** Nobody can hold it for as long as another ship guards it: a dark bar runs all round where the notches are. As it gives way it comes apart into them. */
export function barred(t: CanvasRenderingContext2D, at: Spot, r: number, z: number, notches: number, open: number, opens: () => void): void {
  if (open >= 1) return;
  const step = WHOLE / notches, gap = open === 0 ? 0 : step * (0.06 + 0.3 * open), far = r + 16 * z * open;
  t.save(); opens(); t.lineCap = "butt"; t.globalAlpha *= 1 - open * open;
  for (const [wide, color] of [[17, DARK], [13, "rgba(206,210,220,.78)"], [9.5, "#1b1522"]] as const) for (let i = 0; i < (open === 0 ? 1 : notches); i++) {
    t.strokeStyle = color; t.lineWidth = wide * z; t.beginPath();
    if (open === 0) t.arc(at.x, at.y, far, 0, WHOLE); else t.arc(at.x, at.y, far, TOP + i * step + gap, TOP + (i + 1) * step - gap);
    t.stroke();
  }
  t.restore();
}
