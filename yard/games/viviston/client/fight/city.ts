// The small window on Viviston: from the ninth turn on each turn puts out one of its lights, and the one that goes is seen
// before it does.

import type { Spot } from "./arms-types.ts";
import type { PutsCity } from "../../look/city/on-board.ts";
import { C, font, write } from "./ink.ts";

/** `px`: how large its words are; `lights`: how many still burn; `guns`: so much they fire with her each turn; `soon`: turns until one goes, 0 for this one, null: none goes yet. `cheer`: how bright all of it is, from 0 as ever to 1: nobody is left in the way. */
export function city(t: CanvasRenderingContext2D, at: Spot, z: number, px: number, lights: number, guns: number, soon: number | null, puts: PutsCity | null, cheer = 0): void {
  const w = 176 * z, h = 96 * z;
  if (cheer > 0) { const c = t.createRadialGradient(at.x, at.y, h * 0.2, at.x, at.y, w * 1.1); c.addColorStop(0, `rgba(255,206,120,${0.6 * cheer})`); c.addColorStop(1, "rgba(255,180,80,0)"); t.fillStyle = c; t.beginPath(); t.arc(at.x, at.y, w * 1.1, 0, 7); t.fill(); }
  puts?.(t, at, w, lights, soon === 0 ? 1 : 0);
  t.save();
  t.translate(at.x, at.y);
  // What goes out was not said (asked for so by the lead, 2026-12-23).
  const lines = soon === null ? [] : ["A light of the city", soon > 0 ? "goes out next turn" : "goes out this turn"], row = (i: number): number => h / 2 + 15 * z + 1.2 * px * i;
  lines.forEach((q, i) => { write(t, q, aside(t, q, px, z), row(i), px, C.lamp); });
  if (guns > 0 && cheer <= 0) write(t, `Burns it for ${guns}`, 0, row(lines.length), px, C.chalk);
  t.restore();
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
/** Every mirror of the city on one ship: fine rays out of all of it, which meet there one after the other and leave it white. `wide`: how wide the city is. */
export function glare(t: CanvasRenderingContext2D, a: Spot, wide: number, b: Spot, r: number, q: number, z: number): void {
  const fades = Math.min(1, (1 - q) / 0.4), many = 26;
  t.save(); t.globalCompositeOperation = "lighter"; t.lineCap = "round";
  for (let i = 0; i < many; i++) {
    const on = Math.min(1, Math.max(0, (q - 0.012 * i) / 0.1)) * fades; if (on <= 0) continue;
    const u = ((i * 0.618) % 1) * 2 - 1, v = ((i * 0.382 + 0.2) % 1) * 2 - 1, from = { x: a.x + 0.5 * wide * u, y: a.y + 0.16 * wide * v }, to = { x: b.x + 0.12 * r * v, y: b.y + 0.12 * r * u };
    const c = t.createLinearGradient(from.x, from.y, to.x, to.y); c.addColorStop(0, `rgba(255,226,170,${0.35 * on})`); c.addColorStop(1, `rgba(255,248,228,${0.8 * on})`);
    t.strokeStyle = c; t.lineWidth = (i % 5 === 0 ? 2.4 : 1.1) * z; t.beginPath(); t.moveTo(from.x, from.y); t.lineTo(to.x, to.y); t.stroke();
  }
  const met = Math.min(1, q / 0.3) * fades, c = t.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * 1.5); c.addColorStop(0, `rgba(255,252,240,${0.95 * met})`); c.addColorStop(0.25, `rgba(255,228,170,${0.6 * met})`); c.addColorStop(0.6, `rgba(255,170,90,${0.2 * met})`); c.addColorStop(1, "rgba(255,150,70,0)");
  t.fillStyle = c; t.beginPath(); t.arc(b.x, b.y, r * 1.5, 0, 7); t.fill(); t.restore();
}
