// What lay in a light before, in ink: a blot of bare paper behind it, or a line round it. Nothing glows here.

import { styleA } from "../../look/dress.ts";
import { INKS } from "./inks.ts";

type G = CanvasRenderingContext2D;
/** A place left bare on the sky, with an uneven edge, for what is meant (its middle where the canvas stands). */
export function blot(g: G, r: number, ink: string = INKS.blue): void {
  g.save(); g.beginPath();
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * Math.PI, far = r * (1 + 0.028 * Math.sin(3 * a + 1) + 0.018 * Math.sin(7 * a + 2)); if (i === 0) g.moveTo(Math.cos(a) * far, Math.sin(a) * far); else g.lineTo(Math.cos(a) * far, Math.sin(a) * far); }
  g.fillStyle = INKS.paper; g.globalAlpha *= 0.78; g.fill(); g.globalAlpha /= 0.78; g.setLineDash([]); g.lineWidth = Math.max(1.4, r / 42); g.strokeStyle = ink; g.stroke(); g.restore();
}
/** Look here: short strokes of the pen all round a thing, but over it, where its arm comes from. */
export function rays(g: G, r: number, ink: string = INKS.blue): void {
  g.save(); g.lineCap = "round";
  for (const [wide, color] of [[Math.max(5.4, r / 11), INKS.paper], [Math.max(2.4, r / 26), ink]] as const) {
    g.lineWidth = wide; g.strokeStyle = color; g.beginPath();
    for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + 0.62 + (i / 14) * (2 * Math.PI - 1.24), from = r * (0.86 + 0.03 * Math.sin(5 * i)), to = r * (i % 2 === 0 ? 1.1 : 1.02); g.moveTo(Math.cos(a) * from, Math.sin(a) * from); g.lineTo(Math.cos(a) * to, Math.sin(a) * to); }
    g.stroke();
  }
  g.restore();
}
/** The way that was made last, ruled in ink over a rim of paper. */
export function ruled(g: G, wide: number, ink: string = INKS.blue): void { g.save(); g.setLineDash([]); g.lineJoin = "round"; g.strokeStyle = INKS.paper; g.lineWidth = 2 * wide + 3; g.stroke(); g.strokeStyle = ink; g.lineWidth = 2 * wide; g.stroke(); g.restore(); }
/** How a picture of the look before is shown when it is not meant now: washed out towards the paper, where it was darkened on the dark. */
export const washed = (seen: number): string => (seen > 0.99 ? "" : /* a flat colour turns grey by that: there it lets the page through */ styleA ? ` opacity(${(0.36 + 0.64 * seen).toFixed(2)})` : ` contrast(${(0.4 + 0.6 * seen).toFixed(2)}) brightness(${(1 + 0.62 * (1 - seen)).toFixed(2)})`);
