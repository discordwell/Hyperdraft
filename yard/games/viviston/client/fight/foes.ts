// The ships of the three peoples on the board, their wrecks, and the things that are held. A painted ship is used where there is one;
// until then a black, hard, exact shape for each kind.

import { painted } from "../art.ts";
import { standIn } from "../peoples.ts";
import { boxPaint, paintNumber } from "../racks.ts";
import { shortened } from "../short.ts";
import { NEW_LOOK } from "../weapons.ts";
import type { Torn } from "./bends.ts";
import { C } from "./ink.ts";

const PAINT = boxPaint(2);

type P = readonly (readonly [number, number])[];
/** Outlines in a box from -1 to 1, bow down. Every ship is the same left and right but for one thing that is not. */
const HULLS: readonly P[] = [
  [[-0.2, -0.95], [0.2, -0.95], [0.3, -0.5], [0.62, -0.62], [0.78, -0.2], [0.34, 0.02], [0.2, 0.55], [0.05, 1], [-0.05, 1], [-0.2, 0.55], [-0.34, 0.02], [-0.78, -0.2], [-0.62, -0.62], [-0.3, -0.5]],
  [[-0.95, -0.5], [-0.4, -0.72], [0.4, -0.72], [0.95, -0.5], [0.78, 0.1], [0.5, 0.18], [0.44, 0.78], [0.24, 0.78], [0.18, 0.24], [-0.18, 0.24], [-0.24, 0.78], [-0.44, 0.78], [-0.5, 0.18], [-0.78, 0.1]],
  [[-1, -0.42], [-0.62, -0.6], [0.62, -0.6], [1, -0.42], [0.92, 0.02], [0.8, 0.62], [0.7, 0.08], [0.36, 0.12], [0.28, 0.7], [0.18, 0.14], [-0.18, 0.14], [-0.28, 0.7], [-0.36, 0.12], [-0.7, 0.08], [-0.8, 0.62], [-0.92, 0.02]],
  [[-0.98, -0.3], [-0.5, -0.86], [-0.14, -0.7], [0, -1], [0.14, -0.7], [0.5, -0.86], [0.98, -0.3], [0.7, 0.14], [0.6, 0.66], [0.42, 0.24], [0.16, 0.3], [0, 0.98], [-0.16, 0.3], [-0.42, 0.24], [-0.6, 0.66], [-0.7, 0.14]],
  [[-0.72, -0.72], [0, -0.42], [0.72, -0.72], [0.52, -0.02], [0.16, 0.34], [0, 0.86], [-0.16, 0.34], [-0.52, -0.02]],
];
const CLAW: P = [[-0.2, 1], [-0.72, 0.2], [-0.66, -0.7], [-0.4, -0.16], [0, 0.16], [0.4, -0.16], [0.66, -0.7], [0.72, 0.2], [0.2, 1]];
const NAMED: Readonly<Record<string, P>> = { pike: HULLS[0]!, mortar: HULLS[1]!, comb: HULLS[2]!, warden: HULLS[3]!, gnat: HULLS[4]!, claw: CLAW };
const hash = (s: string): number => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0; return h; };
const hullOf = (kind: string): P => NAMED[kind] ?? HULLS[hash(kind) % HULLS.length]!;

const images = new Map<string, HTMLImageElement>();
/** A picture by its place in `art`, as `foe/picket`; null: there is none, or it is not here yet. */
export function picture(slot: string): HTMLImageElement | null {
  const url = painted(slot);
  if (url === null) return null;
  let im = images.get(slot);
  if (im === undefined) { im = new Image(); im.src = url; images.set(slot, im); }
  return im.complete && im.naturalWidth > 0 ? im : null;
}

/** Settles when it is here and unpacked, or will not come. */
export async function comes(slot: string): Promise<void> { picture(slot); await images.get(slot)?.decode().catch(() => undefined); }

const trace = (g: CanvasRenderingContext2D, p: P, r: number): void => { g.beginPath(); p.forEach(([x, y], i) => (i === 0 ? g.moveTo(x * r, y * r) : g.lineTo(x * r, y * r))); g.closePath(); };

/** How long a plain ship is, in its radii. */
export const PLAIN = 2.3;
/** A ship, its middle at 0,0. `lit`: 0 to 1, its edges catch the light. */
export function ship(g: CanvasRenderingContext2D, kind: string, r: number, lit = 0): void {
  const im = picture(`foe/${kind}`) ?? picture(`foe/${standIn(kind)}`);
  if (im !== null) {
    const k = (PLAIN * r) / Math.max(im.naturalWidth, im.naturalHeight);
    g.drawImage(im, (-im.naturalWidth * k) / 2, (-im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
    return;
  }
  const p = hullOf(kind);
  g.save();
  g.shadowColor = "rgba(2,6,10,.55)"; g.shadowBlur = r * 0.35; g.shadowOffsetY = r * 0.12;
  trace(g, p, r);
  const body = g.createLinearGradient(-r, -r, r * 0.6, r);
  body.addColorStop(0, "#4a5664"); body.addColorStop(0.28, "#171b21"); body.addColorStop(0.62, "#0b0d11"); body.addColorStop(1, "#1d242d");
  g.fillStyle = body; g.fill();
  g.restore();
  g.save();
  trace(g, p, r); g.clip();
  // plates: straight seams, each with its lit lower edge
  for (let i = 0; i < 9; i++) { const y = r * (-0.9 + i * 0.22); g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(-r, y, 2 * r, Math.max(1, r * 0.014)); g.fillStyle = "rgba(150,175,200,.13)"; g.fillRect(-r, y + r * 0.016, 2 * r, Math.max(1, r * 0.012)); }
  g.fillStyle = "rgba(0,0,0,.42)"; g.fillRect(-r * 0.012, -r, r * 0.024, 2 * r);
  // a row of exact little windows
  for (let i = -5; i <= 5; i++) { if ((hash(kind) >> (i + 5)) & 1) continue; g.fillStyle = "rgba(208,226,255,.75)"; g.fillRect(i * r * 0.11 - r * 0.012, -r * 0.33, r * 0.024, r * 0.05); }
  g.restore();
  trace(g, p, r);
  g.lineJoin = "miter"; g.lineWidth = Math.max(1.2, r * 0.022); g.strokeStyle = `rgba(${lit > 0 ? "214,234,255" : "141,160,179"},${0.75 + 0.25 * lit})`; g.stroke();
}

/** What is left of one: a broken piece of the same ship. */
export function wreck(g: CanvasRenderingContext2D, kind: string, r: number): void {
  g.save();
  g.rotate(0.55 + (hash(kind) % 7) * 0.09);
  g.beginPath(); g.moveTo(-1.3 * r, -1.2 * r); g.lineTo(0.5 * r, -1.2 * r); g.lineTo(0.22 * r, -0.62 * r); g.lineTo(0.5 * r, -0.3 * r); g.lineTo(0.12 * r, 0.02 * r); g.lineTo(0.3 * r, 0.42 * r); g.lineTo(-0.2 * r, 0.7 * r); g.lineTo(-1.3 * r, 0.5 * r); g.closePath(); g.clip();
  g.translate(r * 0.28, r * 0.12);
  ship(g, kind, r * 1.16);
  g.restore();
}

/** Smaller copies of a picture, each 0.71 times the one before. Drawn at a seventh of its size in one go, a picture of fine lines comes out frayed. */
const smaller = new Map<HTMLImageElement | HTMLCanvasElement, (HTMLImageElement | HTMLCanvasElement)[]>();
/** Half the way from one groove of a container's side to the next, in shares of its width; and how many dots across it is where its grooves are too fine to be drawn. */
const GROOVE = 5 / 320, FINE = 88;
/** The copy that is just larger than so many dots across. */
function atSize(im: HTMLImageElement | HTMLCanvasElement, dots: number): HTMLImageElement | HTMLCanvasElement {
  const all = smaller.get(im) ?? [im];
  smaller.set(im, all);
  let n = 0;
  for (; im.width * Math.SQRT1_2 ** (n + 1) >= Math.max(dots, 8); n++) {
    if (all[n + 1] !== undefined) continue;
    const c = document.createElement("canvas"), k = Math.SQRT1_2 ** (n + 1); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    // From the one two before: each dot of it is then the mean of just four.
    const from = all[Math.max(0, n - 1)] as HTMLImageElement, g = c.getContext("2d") as CanvasRenderingContext2D;
    g.drawImage(from, 0, 0, c.width, c.height);
    // Each groove laid on the ridge beside it: a plain painted side is left, where single dark dots were.
    if (c.width < FINE && from.width >= FINE) { g.globalAlpha = 0.5; g.drawImage(from, GROOVE * c.width, 0, c.width, c.height); }
    all[n + 1] = c;
  }
  return all[n] as HTMLImageElement;
}
/** Whether the picture of a container painted so is there. */
export const boxSeen = (paint: string | null): boolean => picture(`box/${paintNumber(paint ?? PAINT)}`) !== null;
/** How high a container is for its width, as she has them on her: on trial as they are painted there (asked for so, 2026-12-23). */
export const BOX = NEW_LOOK ? 0.44 : 0.75;
/** The same one, pressed in in the middle by a blow it held; null until its picture is here. How high it is for its width. */
export function crushed(paint: string | null, w: number): ((g: CanvasRenderingContext2D) => void) | null { const im = picture(`box/crushed-${paintNumber(paint ?? PAINT)}`), h = w * (142 / 420); return im === null ? null : (g) => g.drawImage(im, -w / 2, -h / 2, w, h); }
/** The same one torn in two, with what was in it; null until both pictures are here. */
export function torn(paint: string | null): Torn | null { const halves = picture(`box/burst-${paintNumber(paint ?? PAINT)}`), parcels = picture("box/parcels"); return halves === null || parcels === null ? null : { halves, parcels }; }
/** A shipping container from its side: one of hers, as she has them on her (`node ship/bake.mjs box`); until its picture is here, a plain one. */
export function box(g: CanvasRenderingContext2D, paint: string | null, w: number, h = w * BOX): void {
  const im = picture(`box/${paintNumber(paint ?? PAINT)}`), x = -w / 2, y = -h / 2;
  if (im !== null) { const at = g.getTransform(), short = shortened(im, h / w); g.drawImage(atSize(short, w * Math.hypot(at.a, at.b)), x, y, w, h); return; }
  g.fillStyle = paint ?? PAINT; g.fillRect(x, y, w, h);
  const shade = g.createLinearGradient(0, y, 0, y + h); shade.addColorStop(0, "rgba(255,255,255,.26)"); shade.addColorStop(0.25, "rgba(255,255,255,.04)"); shade.addColorStop(1, "rgba(10,14,20,.45)");
  g.fillStyle = shade; g.fillRect(x, y, w, h);
  for (let k = 1; k < 13; k++) { g.fillStyle = k % 2 ? "rgba(0,0,0,.2)" : "rgba(255,255,255,.09)"; g.fillRect(x + (w * k) / 13.4, y + h * 0.09, w * 0.03, h * 0.82); }
  // rust from the lower corners
  for (const [cx, cy, cr] of [[0.06, 0.96, 0.2], [0.93, 0.9, 0.15], [0.55, 1.02, 0.12]] as const) { const rust = g.createRadialGradient(x + w * cx, y + h * cy, 0, x + w * cx, y + h * cy, w * cr); rust.addColorStop(0, "rgba(84,40,22,.75)"); rust.addColorStop(1, "rgba(84,40,22,0)"); g.fillStyle = rust; g.fillRect(x, y, w, h); }
  g.lineWidth = Math.max(1, w * 0.028); g.strokeStyle = "rgba(12,16,20,.78)"; g.strokeRect(x, y, w, h);
}

/** Something of hers that has grown to stand in front of a rib. */
export function plate(g: CanvasRenderingContext2D, r: number): void {
  const c = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.15);
  c.addColorStop(0, "#fdf3e6"); c.addColorStop(0.55, "#d9bfa9"); c.addColorStop(1, "#6d4a4c");
  g.fillStyle = c; g.beginPath(); g.moveTo(-r, -r * 0.1); g.bezierCurveTo(-r * 0.9, -r * 0.8, r * 0.7, -r * 0.95, r, -r * 0.15); g.bezierCurveTo(r * 1.05, r * 0.5, r * 0.3, r * 0.78, -r * 0.1, r * 0.7); g.bezierCurveTo(-r * 0.7, r * 0.66, -r * 1.05, r * 0.4, -r, -r * 0.1); g.fill();
  g.strokeStyle = "rgba(67,20,43,.6)"; g.lineWidth = r * 0.05;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.ellipse(0, r * 0.05, r * i * 0.24, r * i * 0.17, 0, 0.3, 5.2); g.stroke(); }
}
