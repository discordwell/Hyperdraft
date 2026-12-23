// The small window on Viviston: from the ninth turn on each turn puts out one of its lights, and the one that goes is seen
// before it does.

import type { Spot } from "./arms-types.ts";
import { HAND } from "./finger.ts";
import { C, font, write } from "./ink.ts";

const hash = (n: number): number => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** The painted city, small: all that burns but the last light, that light by itself, and where it is from the middle, in widths and heights. */
export type Town = { readonly stands: HTMLCanvasElement; readonly last: HTMLCanvasElement; readonly goes: Spot | null };
/** `town`: it stands there itself, on nothing, and not in a window (asked for so, 2026-12-23). */
/** `lights`: how many still burn; `guns`: so much they fire with her each turn; `soon`: turns until one goes, 0 for this one, null: none goes yet. `cheer`: how bright all of it is, from 0 as ever to 1: nobody is left in the way. */
export function city(t: CanvasRenderingContext2D, at: Spot, z: number, lights: number, guns: number, soon: number | null, now: number, picture: CanvasImageSource | null, calm: boolean, cheer = 0, town: Town | null = null): void {
  const w = 176 * z, h = 96 * z, px = Math.max(HAND, 16 * z);
  t.save();
  t.translate(at.x, at.y);
  const frame = (): void => { t.beginPath(); t.roundRect(-w / 2, -h / 2, w, h, [4 * z, 18 * z, 5 * z, 14 * z]); };
  if (cheer > 0) { const c = t.createRadialGradient(0, 0, h * 0.3, 0, 0, w * 1.15); c.addColorStop(0, `rgba(255,206,120,${0.75 * cheer})`); c.addColorStop(1, "rgba(255,180,80,0)"); t.fillStyle = c; t.beginPath(); t.arc(0, 0, w * 1.15, 0, 7); t.fill(); }
  const on = soon !== 0 ? 1 : calm ? 0.6 : 0.35 + 0.65 * Math.abs(Math.sin(now * 5.3) * Math.sin(now * 1.9));
  if (town !== null) {
    const wide = 1.24 * w, high = (wide * town.stands.height) / town.stands.width, put = (of: HTMLCanvasElement, seen: number): void => { t.globalAlpha = seen; t.drawImage(of, -wide / 2, -high / 2, wide, high); t.globalAlpha = 1; };
    put(town.stands, 1); put(town.last, on);
    if (cheer > 0) { t.globalCompositeOperation = "lighter"; put(town.stands, 0.6 * cheer); t.globalCompositeOperation = "source-over"; }
    if (soon !== null && town.goes !== null) { t.strokeStyle = C.chalk; t.lineWidth = 1.6 * z; t.beginPath(); t.arc(town.goes.x * wide, town.goes.y * high, 9 * z, 0, 7); t.stroke(); }
    words(t, 0.84 * high, z, px, soon, cheer > 0 ? 0 : guns); t.restore(); return;
  }
  t.shadowColor = "rgba(6,12,14,.6)"; t.shadowBlur = 14 * z; t.fillStyle = "#0d1719"; frame(); t.fill(); t.shadowBlur = 0;
  t.save(); frame(); t.clip();
  if (picture !== null) { const p = picture as HTMLImageElement, s = Math.max(w / p.width, h / p.height) * 1.5; t.globalAlpha = 0.75; t.drawImage(p, (-p.width * s) / 2, (-p.height * s) * 0.55, p.width * s, p.height * s); t.globalAlpha = 1; }
  else { t.fillStyle = "#16262a"; for (let i = 0; i < 17; i++) { const x = -w / 2 + (i * w) / 16, tall = (22 + 46 * hash(i + 3)) * z; t.fillRect(x, h / 2 - tall, w / 16 + 1, tall); } }
  for (let i = 0; i < lights; i++) {
    const x = (hash(i + 1) - 0.5) * w * 0.9, y = h * (0.42 - 0.62 * hash(i + 71) ** 1.6), goes = soon !== null && i === lights - 1, burns = goes ? on : 1;
    const r = (goes ? 15 : 5 + 7 * cheer) * z, c = t.createRadialGradient(x, y, 0, x, y, r);
    c.addColorStop(0, `rgba(255,214,128,${burns})`); c.addColorStop(0.25, `rgba(255,190,92,${0.6 * burns})`); c.addColorStop(1, "rgba(255,170,70,0)");
    t.fillStyle = c; t.beginPath(); t.arc(x, y, r, 0, 7); t.fill();
    if (goes) { t.strokeStyle = C.chalk; t.lineWidth = 1.6 * z; t.beginPath(); t.arc(x, y, 9 * z, 0, 7); t.stroke(); }
  }
  if (cheer > 0) { t.globalCompositeOperation = "lighter"; t.fillStyle = `rgba(255,190,100,${0.3 * cheer})`; t.fillRect(-w / 2, -h / 2, w, h); }
  t.restore();
  t.strokeStyle = cheer > 0 ? C.lamp : "rgba(235,228,216,.5)"; t.lineWidth = 1.5 * z; frame(); t.stroke();
  words(t, h, z, px, soon, cheer > 0 ? 0 : guns);
  t.restore();
}
/** What stands under it. */
function words(t: CanvasRenderingContext2D, h: number, z: number, px: number, soon: number | null, guns: number): void {
  // What goes out was not said (asked for so by the lead, 2026-12-23).
  const lines = soon === null ? [] : ["A light of the city", soon > 0 ? "goes out next turn" : "goes out this turn"], row = (i: number): number => h / 2 + 15 * z + 1.2 * px * i;
  lines.forEach((q, i) => { write(t, q, aside(t, q, px, z), row(i), px, C.lamp); });
  if (guns > 0) write(t, `Burns it for ${guns}`, 0, row(lines.length), px, C.chalk);
}
/** Half of a line under the window may be wider than there is room at the edge: it moves in by the rest. */
function aside(t: CanvasRenderingContext2D, text: string, px: number, z: number): number { t.save(); t.font = font(px); const half = t.measureText(text).width / 2; t.restore(); return Math.min(0, 110 * z - half); }
/** A mirror of the city turns its light on a ship: a pale ray that widens on its way, seen for a moment. `q`: how far on it is, 0 to 1. */
export function ray(t: CanvasRenderingContext2D, a: Spot, b: Spot, wide: number, q: number, z: number): void {
  const far = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / far, ny = (b.x - a.x) / far, on = Math.min(1, q / 0.18) * Math.min(1, (1 - q) / 0.45);
  t.save(); t.globalCompositeOperation = "lighter";
  for (const [k, alpha] of [[1, 0.10], [0.6, 0.14], [0.25, 0.30]] as const) {
    const c = t.createLinearGradient(a.x, a.y, b.x, b.y); c.addColorStop(0, `rgba(255,244,214,${alpha * 1.6 * on})`); c.addColorStop(1, `rgba(255,232,180,${alpha * on})`); t.fillStyle = c;
    t.beginPath(); t.moveTo(a.x + nx * 2 * z, a.y + ny * 2 * z); t.lineTo(b.x + nx * wide * k, b.y + ny * wide * k); t.lineTo(b.x - nx * wide * k, b.y - ny * wide * k); t.lineTo(a.x - nx * 2 * z, a.y - ny * 2 * z); t.fill();
  }
  const c = t.createRadialGradient(b.x, b.y, 0, b.x, b.y, wide * 1.3); c.addColorStop(0, `rgba(255,240,205,${0.75 * on})`); c.addColorStop(0.4, `rgba(255,214,140,${0.3 * on})`); c.addColorStop(1, "rgba(255,190,100,0)"); t.fillStyle = c; t.beginPath(); t.arc(b.x, b.y, wide * 1.3, 0, 7); t.fill();
  t.restore();
}
