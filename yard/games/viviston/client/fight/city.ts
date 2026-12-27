// The small window on Viviston: from the ninth turn on each turn puts out one of its lights, and the one that goes is seen
// before it does.

import type { Spot } from "./arms-types.ts";
import type { PutsCity } from "../../look/city/on-board.ts";
import { INKS } from "../ink/inks.ts";
import { C, font, write } from "./ink.ts";

/** `px`: how large its words are; `lights`: how many still burn; `soon`: turns until one goes, 0 for this one, null: none goes yet. `cheer`: how bright all of it is, from 0 as ever to 1: nobody is left in the way. */
export function city(t: CanvasRenderingContext2D, at: Spot, z: number, px: number, lights: number, soon: number | null, puts: PutsCity | null, cheer = 0): void {
  const w = 176 * z, h = 96 * z;
  if (cheer > 0) { const c = t.createRadialGradient(at.x, at.y, h * 0.2, at.x, at.y, w * 1.1); c.addColorStop(0, `rgba(255,206,120,${0.6 * cheer})`); c.addColorStop(1, "rgba(255,180,80,0)"); t.fillStyle = c; t.beginPath(); t.arc(at.x, at.y, w * 1.1, 0, 7); t.fill(); }
  puts?.(t, at, w, lights, soon === 0 ? 1 : 0);
  t.save();
  t.translate(at.x, at.y);
  // What goes out was not said (asked for so by the lead, 2026-12-23).
  const lines = soon === null ? [] : ["A light of the city", soon > 0 ? "goes out next turn" : "goes out this turn"], row = (i: number): number => h / 2 + 15 * z + 1.2 * px * i;
  lines.forEach((q, i) => { write(t, q, aside(t, q, px, z), row(i), px, C.lamp); });
  t.restore();
}
/** Half of a line under the window may be wider than there is room at the edge: it moves in by the rest. */
function aside(t: CanvasRenderingContext2D, text: string, px: number, z: number): number { t.save(); t.font = font(px); const half = t.measureText(text).width / 2; t.restore(); return Math.min(0, 110 * z - half); }
/** The city's light on a ship: a pale ray that widens on its way, seen for a moment. `q`: how far on it is, 0 to 1. */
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
/** Which hatch of the ship goes when, from its stern, 0, to its bow, 1: no two beside each other. */
const HATCHES = [0.42, 0.86, 0.1, 0.62, 0.26, 0.98, 0.74] as const;
/** A star with so many points, as a comic has it where something bursts. */
function star(t: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number, points = 9): void { t.beginPath(); for (let i = 0; i < 2 * points; i++) { const far = i % 2 === 0 ? r * (0.82 + 0.18 * Math.cos(i * 2.4)) : 0.52 * r, way = turn + (i * Math.PI) / points; t.lineTo(x + far * Math.cos(way), y + far * Math.sin(way)); } t.closePath(); }
/**
 * The radio has called Viviston, and whoever is aboard that ship breaks it from the inside: the call goes out at `a`, then one hatch after the other flies open along its hull, whose middle is `b` and whose bow is `keel` from there.
 * It is hurt at `on` = 1, and nothing of this is seen any more at 1 + `after`. An uprising, and no beam of light (asked for so by the owner, 2026-12-27).
 */
export function revolt(t: CanvasRenderingContext2D, a: Spot, b: Spot, keel: Spot, on: number, after: number, z: number): void {
  const long = Math.hypot(keel.x, keel.y) || 1, nx = -keel.y / long, ny = keel.x / long;
  t.save(); t.lineJoin = "round"; t.lineCap = "round";
  for (let i = 0; i < 3; i++) for (const side of [0, Math.PI]) {
    const q = 2 * on - 0.24 * i; if (q <= 0 || q >= 1) continue; const wave = (): void => { t.beginPath(); t.arc(a.x, a.y, (34 + 52 * q) * z, side - 0.62, side + 0.62); t.stroke(); };
    t.globalAlpha = Math.min(1, 3 * (1 - q)); t.strokeStyle = INKS.paper; t.lineWidth = 8 * z; wave(); t.strokeStyle = INKS.black; t.lineWidth = 3.6 * z; wave();
  }
  HATCHES.forEach((at, i) => {
    const q = (on - 0.4 - 0.085 * i) / 0.34; if (q <= 0) return;
    const u = 1.7 * at - 0.85, out = i % 2 === 0 ? 1 : -1, x = b.x + u * keel.x + out * 7 * z * nx, y = b.y + u * keel.y + out * 7 * z * ny, gone = Math.max(0, Math.min(1, (on - 1) / after));
    // The lid of it, turning over as it goes.
    const far = 74 * z * (1 - (1 - Math.min(1, 0.5 * q)) ** 2); t.save(); t.globalAlpha = 1 - gone; t.translate(x + far * (out * nx + 0.3 * u * (keel.x / long)), y + far * (out * ny + 0.3 * u * (keel.y / long))); t.rotate(3.4 * q + i); t.beginPath(); t.rect(-8 * z, -5 * z, 16 * z, 10 * z); t.fillStyle = INKS.grey; t.fill(); t.strokeStyle = INKS.black; t.lineWidth = 2.4 * z; t.stroke(); t.restore();
    if (q >= 1.5) return;
    const r = (13 + 13 * ((i * 0.618) % 1) + 10) * z * Math.min(1, 3.2 * q) * (q < 0.9 ? 1 : 1 - (q - 0.9) / 0.6), turn = 0.7 * i;
    t.globalAlpha = 1; star(t, x, y, r, turn); t.fillStyle = INKS.paper; t.fill(); t.strokeStyle = INKS.black; t.lineWidth = 2.6 * z; t.stroke(); star(t, x, y, 0.56 * r, turn + 0.2); t.fillStyle = INKS.red; t.fill();
  });
  t.restore();
}
