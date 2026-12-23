// The small window on Viviston, the grown city in the shadow of its planet: from the ninth turn on each turn one more quarter goes dark, and which one is seen before it does. In the last fight the
// quarters that still have light turn their mirrors on the ships.

import type { Spot } from "./arms-types.ts";
import { C, write } from "./ink.ts";

const hash = (n: number): number => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Its forty quarters, in shares of the picture: along the trunk and the four branches the city has grown in (`art/sky/viviston-far.webp`). The first of them burn longest. */
const BRANCHES = [[0.36, 0.86, 0.34, 0.42], [0.34, 0.55, 0.13, 0.62], [0.36, 0.55, 0.60, 0.30], [0.58, 0.55, 0.65, 0.12], [0.44, 0.62, 0.82, 0.64]] as const;
const QUARTERS: readonly Spot[] = Array.from({ length: 40 }, (_, i) => { const [ax, ay, bx, by] = BRANCHES[(i * 3) % 5] as (typeof BRANCHES)[number], q = hash(i + 3), off = 0.13 * (hash(i + 41) - 0.5); return { x: ax + (bx - ax) * q + off, y: ay + (by - ay) * q + off * 1.4 * (hash(i + 90) - 0.2) }; });

/** `lights`: how many quarters still have light; `guns`: so much their mirrors do with her each turn; `soon`: turns until one goes dark, 0 for this one, null: none goes yet. `cheer`: how bright all of it is, from 0 as ever to 1: nobody is left in the way. */
export function city(t: CanvasRenderingContext2D, at: Spot, z: number, lights: number, guns: number, soon: number | null, now: number, picture: CanvasImageSource | null, calm: boolean, cheer = 0): void {
  const w = 176 * z, h = 96 * z, light = (x: number, y: number, r: number, on: number): void => { const c = t.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(255,226,164,${on})`); c.addColorStop(0.22, `rgba(255,196,108,${0.5 * on})`); c.addColorStop(1, "rgba(255,170,70,0)"); t.fillStyle = c; t.beginPath(); t.arc(x, y, r, 0, 7); t.fill(); };
  t.save();
  t.translate(at.x, at.y);
  const frame = (): void => { t.beginPath(); t.rect(-w / 2, -h / 2, w, h); };
  if (cheer > 0) { t.save(); t.scale(1, 0.7); light(0, 0, w * 1.15, 0.75 * cheer); t.restore(); }
  t.fillStyle = "#020305"; frame(); t.fill();
  t.save(); frame(); t.clip();
  if (picture !== null) { const p = picture as HTMLImageElement, s = Math.max(w / p.width, h / p.height); t.globalAlpha = 0.35 + 0.65 * Math.max(cheer, Math.min(1, lights / 30)); t.drawImage(p, (-p.width * s) / 2, (-p.height * s) / 2, p.width * s, p.height * s); t.globalAlpha = 1; }
  t.globalCompositeOperation = "lighter";
  for (let i = 0; i < Math.min(lights, QUARTERS.length); i++) {
    const q = QUARTERS[i] as Spot, x = (q.x - 0.5) * w, y = (q.y - 0.5) * h, goes = soon !== null && i === lights - 1, on = !goes || soon > 0 ? 1 : calm ? 0.6 : 0.35 + 0.65 * Math.abs(Math.sin(now * 5.3) * Math.sin(now * 1.9));
    light(x, y, (goes ? 13 : 6 + 7 * cheer) * z, on);
    // Its mirror, a small bright line high over it, turned to us.
    if (guns > 0) { const turn = -0.5 + 0.35 * hash(i + 7) + (calm ? 0 : 0.12 * Math.sin(now * 0.8 + i)), up = y - (9 + 9 * hash(i + 17)) * z, l = 3.4 * z; t.strokeStyle = "rgba(255,248,230,.95)"; t.lineWidth = 1.3 * z; t.beginPath(); t.moveTo(x - Math.cos(turn) * l, up - Math.sin(turn) * l); t.lineTo(x + Math.cos(turn) * l, up + Math.sin(turn) * l); t.stroke(); }
  }
  t.globalCompositeOperation = "source-over";
  if (soon !== null && lights > 0) { const q = QUARTERS[Math.min(lights, QUARTERS.length) - 1] as Spot; t.strokeStyle = C.chalk; t.lineWidth = 1.6 * z; t.beginPath(); t.arc((q.x - 0.5) * w, (q.y - 0.5) * h, 9 * z, 0, 7); t.stroke(); }
  if (cheer > 0) { t.globalCompositeOperation = "lighter"; t.fillStyle = `rgba(255,190,100,${0.22 * cheer})`; t.fillRect(-w / 2, -h / 2, w, h); }
  t.restore();
  t.strokeStyle = cheer > 0 ? C.lamp : "rgba(235,228,216,.32)"; t.lineWidth = 1 * z; frame(); t.stroke();
  if (soon !== null) write(t, soon > 0 ? "Goes out next turn" : "Goes out this turn", 0, h / 2 + 15 * z, 16 * z, C.lamp);
  if (guns > 0 && cheer <= 0) write(t, `Fires ${guns} with us`, 0, h / 2 + (soon === null ? 15 : 35) * z, 16 * z, C.chalk);
  t.restore();
}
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
