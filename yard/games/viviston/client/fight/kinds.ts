// What stands about the ships: their names, what they burn off her, and three that are no ship to lay hands on like the rest. The Tether is hauled in length by length; Absolute is as long as she is, and its
// cells are slits in it, one of them warm, never the same one for long. Where the painted ships cannot be drawn (no WebGL), the three are drawn here in lines.

import type { Spot } from "./arms-types.ts";
import { C, fold, font, write } from "./ink.ts";
import type { Mark } from "./marks.ts";
import type { Fight, Foe } from "./seam.ts";

/** Where the board has things, and how large. */
export type Eye = { readonly z: number; readonly now: number; readonly calm: boolean; p(id: string): Spot; /** Where its number stands. */ mark(f: Foe): Spot; r(id: string): number; rib(n: number): Spot; /** Where something stands that is in front of a rib. */ front(n: number): Spot };
/** No ship like the rest: nothing is thrown out of these, and their names are said on a phone too. */
export const DRAWN: ReadonlySet<string> = new Set(["cable", "station", "everythingInItsPlace"]);

/** The long ship is as long as she is: put in front of a rib it stays where it is, and one leaf of it hangs down there. */
export const moved = (f: Foe): boolean => f.rib !== null && f.kind !== "everythingInItsPlace";

export const lit = (f: Foe): boolean => f.acts.some((a) => a.t === "shot" && (a.in ?? 0) <= 0);
export const next = (f: Foe): boolean => !lit(f) && f.acts.some((a) => a.t === "load" || a.t === "shot");
/** What a ship burns off her each turn, whoever holds it. */
export const grazes = (f: Foe): number => f.acts.reduce((n, a) => n + (a.t === "graze" ? (a.n ?? 0) : 0), 0);
/** How near a ship on a cable has been brought: 0 as far off as it began, 1 there is no cable. */
export const near = (v: Fight): number => { const c = v.foes.find((f) => f.kind === "cable"); return c === undefined ? 1 : 1 - c.hull / Math.max(1, c.max); };

/** Under the ships: the Tether, and the long ship with its cells. */
export function behind(g: CanvasRenderingContext2D, v: Fight, e: Eye, alpha: (id: string) => number, painted: boolean): void {
  const rope = v.foes.find((f) => f.kind === "cable"), far = v.foes.find((f) => f.kind === "properDistance"), long = v.foes.find((f) => f.kind === "everythingInItsPlace"), cells = v.foes.filter((f) => f.kind === "station");
  if (rope !== undefined && !painted) { g.save(); g.globalAlpha = alpha(rope.id); tether(g, rope, far === undefined ? null : e.p(far.id), e); g.restore(); }
  if (long?.rib != null) hung(g, e.p(long.id).y, e.front(long.rib), e.z);
  if (painted) return;
  if (long !== undefined) ranks(g, long, cells, e);
  for (const w of cells) { g.save(); g.globalAlpha = alpha(w.id); cell(g, w, e); g.restore(); }
}

/** Where the cable has its hook in her: on her back, over the second rib. */
export const hooked = (e: Pick<Eye, "z" | "rib">): Spot => { const her = e.rib(1); return { x: her.x + 60 * e.z, y: her.y - 166 * e.z }; };
/** A line of the Drawn: laid of thinner ones, and a warm knot for each length that is still out. */
function tether(g: CanvasRenderingContext2D, f: Foe, ship: Spot | null, e: Eye): void {
  const { z } = e, p = e.p(f.id), end = hooked(e), way: Spot[] = [];
  const at = (a: Spot, b: Spot, bends: number, q: number): Spot => ({ x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q + bends * 4 * q * (1 - q) });
  if (ship !== null) for (let i = 0; i < 24; i++) way.push(at(ship, p, 34 * z, i / 24));
  for (let i = 0; i <= 16; i++) way.push(at(p, end, 22 * z, i / 16));
  g.lineCap = "round"; g.lineJoin = "round";
  for (let n = 0; n < 5; n++) { g.lineWidth = (n === 0 ? 11 : 1.6) * z; g.strokeStyle = n === 0 ? "#120e0c" : `rgba(200,178,150,${0.3 + 0.1 * n})`; g.beginPath(); way.forEach((q, i) => { const y = q.y + (n === 0 ? 0 : 4 * z * Math.sin(i * 1.1 + n * 1.57)); if (i === 0) g.moveTo(q.x, y); else g.lineTo(q.x, y); }); g.stroke(); }
  for (let i = 0; i < f.max; i++) {
    const q = way[Math.round(((i + 0.8) / (f.max + 0.6)) * (way.length - 1))] as Spot, out = i < f.hull;
    g.fillStyle = out ? "#ffb04a" : "rgba(235,228,216,.18)"; g.beginPath(); g.arc(q.x, q.y, (out ? 6.5 : 3.5) * z, 0, 7); g.fill();
  }
}

/** From where to where the long ship reaches: past the last of its cells. */
const reaches = (f: Foe, cells: readonly Foe[], e: Pick<Eye, "z" | "p" | "r">): readonly [number, number] => { const p = e.p(f.id), r = e.r(f.id); return [p.x - r - 40 * e.z, cells.reduce((x, w) => (moved(w) ? x : Math.max(x, e.p(w.id).x + e.r(w.id))), p.x + r) + 74 * e.z]; };
/** Where its painting goes: the cells lie along the middle of it. */
export const longship = (f: Foe, cells: readonly Foe[], e: Pick<Eye, "z" | "p" | "r">): { readonly at: Spot; readonly r: number } => { const [left, right] = reaches(f, cells, e), long = Math.min(1240 * e.z, (right - left + 50 * e.z) / 0.8); return { at: { x: left - 50 * e.z + long / 2, y: e.p(f.id).y - 24 * e.z }, r: long / 2.85 }; };

/** A vane of the Still: a black leaf from one point to another, so wide in its middle, its slats seen as fine lines. */
function leaf(g: CanvasRenderingContext2D, a: Spot, b: Spot, wide: number, slats: number, edge: string, z: number): void {
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * wide, ny = (dx / l) * wide;
  const side = (k: number): void => { g.moveTo(a.x, a.y); g.bezierCurveTo(a.x + dx * 0.2 + nx * k, a.y + dy * 0.2 + ny * k, a.x + dx * 0.75 + nx * k * 1.1, a.y + dy * 0.75 + ny * k * 1.1, b.x, b.y); };
  g.beginPath(); side(1.3); g.bezierCurveTo(a.x + dx * 0.75 - nx * 1.4, a.y + dy * 0.75 - ny * 1.4, a.x + dx * 0.2 - nx * 1.2, a.y + dy * 0.2 - ny * 1.2, a.x, a.y); g.fillStyle = "#05070a"; g.fill();
  g.lineWidth = Math.max(0.6, 0.9 * z); g.strokeStyle = "rgba(176,196,214,.26)"; g.beginPath(); for (let i = 1; i < slats; i++) side(1.3 - (2.6 * i) / slats); g.stroke();
  g.lineWidth = Math.max(0.8, 1.5 * z); g.strokeStyle = edge; g.beginPath(); side(1.3); g.stroke();
}
/** It has let a leaf down before a rib. */
const hung = (g: CanvasRenderingContext2D, from: number, to: Spot, z: number): void => { g.save(); leaf(g, { x: to.x - 46 * z, y: from }, { x: to.x + 30 * z, y: to.y + 42 * z }, 58 * z, 13, "rgba(255,150,84,.75)", z); g.restore(); };
/** Rank behind rank of vanes about a pale cold heart. */
function ranks(g: CanvasRenderingContext2D, f: Foe, cells: readonly Foe[], e: Eye): void {
  const { z } = e, y = e.p(f.id).y, [left, right] = reaches(f, cells, e), long = right - left;
  g.save(); g.strokeStyle = "rgba(178,200,220,.4)"; g.lineWidth = 9 * z; g.lineCap = "round"; g.beginPath(); g.moveTo(left, y + 26 * z); g.lineTo(right, y - 26 * z); g.stroke();
  for (let i = 0; i < 9; i++) { const x = left + (long * (i + 0.5)) / 9; leaf(g, { x: x - long * 0.11, y: y + 74 * z }, { x: x + long * 0.11, y: y - 74 * z }, 52 * z, 11, "rgba(176,196,214,.7)", z); }
  g.restore();
}
/** A slit between two vanes: dark, red at its edges when he comes there next, white where he is. */
function cell(g: CanvasRenderingContext2D, f: Foe, e: Eye): void {
  const p = e.p(f.id), r = e.r(f.id), on = lit(f), soon = next(f);
  const slit = (w: number): void => { g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(w, 0, 0, r); g.quadraticCurveTo(-w, 0, 0, -r); };
  g.translate(p.x, p.y); g.rotate(0.35);
  if (on) { g.save(); g.scale(0.6, 1); const c = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.9); c.addColorStop(0, "rgba(255,160,80,.7)"); c.addColorStop(0.4, "rgba(255,120,50,.25)"); c.addColorStop(1, "rgba(255,110,40,0)"); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * 1.9, 0, 7); g.fill(); g.restore(); }
  slit(r * 0.7); g.fillStyle = on ? "#c8541c" : "#05070a"; g.fill(); g.lineWidth = r * 0.05; g.strokeStyle = on ? "#ffb277" : soon ? "#c8501f" : "#56636f"; g.stroke();
  slit(r * 0.3); g.fillStyle = on ? "#fff6e6" : soon ? "#7a2a10" : "#000"; g.fill();
}

/** What is written at a ship besides its number: who it is, and the little it takes from her whatever she does. */
/** `by`: who has just called it. `n`: what it burns off her this turn, in a word: a drop with "−2" at a ship was read as what the ship loses (player two, 2026-12-22). */
export function tag(t: CanvasRenderingContext2D, f: Foe, name: string, by: string | null, held: boolean, n: number, phone: boolean, e: Eye, far: string | null = null): void {
  const { z } = e, p = e.p(f.id), r = e.r(f.id);
  if (n > 0) { const m = e.mark(f); write(t, `burns us ${n}`, m.x + 10 * z, m.y + 37 * z, phone ? 11 : 17 * z, "#ff9384", "center", "sans", 700); }
  // No hand gets there: said under its name, on a phone in the place of the name, and where something with a number lies there at the top of its ring (asked for so by the lead, 2026-12-22).
  if (far !== null && f.kind !== "station") { const size = phone ? 11 : 15 * z, top = name === ""; write(t, phone ? far.replace(/ (gets there|this turn)$/, "") : far, p.x, top ? Math.max(phone ? 43 : 76 * z, p.y - r - 15 * z) : p.y + r + (phone ? 14 : by === null ? 51 * z : 71 * z), size, "#aebccb", "center", "sans", 400); }
  // On a phone only what is no ship says what it is; a hand has the room under a ship it holds.
  if (held || (phone && !DRAWN.has(f.kind))) return;
  const says = f.kind === "station" ? (lit(f) ? `${name}, warm` : next(f) ? `${name}, warm next` : name) : name;
  const y = p.y + (f.kind === "everythingInItsPlace" ? 96 * z : r + 31 * z), px = phone ? 11 : 16 * z;
  if (name === "") return;
  // The hook and her fin are below it. A hand of 8 was put on it, and it went from 6 to 5: how much a hand does is said (player four, 2026-12-22).
  if (f.kind === "cable") { write(t, `${f.hull} to haul in: 1 a hand, each turn`, p.x, Math.max(phone ? 43 : 76 * z, p.y - r - 34 * z), px, C.lamp, "center", "sans", 400); return; }
  write(t, says, p.x, y, px, f.kind === "station" && lit(f) ? C.lamp : C.bone, "center", "sans", 400);
  if (by !== null) write(t, `Sent by ${by}`, p.x, y + 1.25 * px, px, C.lamp, "center", "sans", 400);
}

/** Where a sign stands: its corner and its size. */
export type Plate = Spot & { readonly w: number; readonly h: number };
/** What a ship forbids or does without a number, on a sign beside it: where it lies on nothing of `read`, and on none of the other `ships`, whose it would seem; or `had`, where it stood. Where that is. */
export function sign(t: CanvasRenderingContext2D, f: Foe, text: string, phone: boolean, e: Eye, read: readonly Mark[], page: { readonly top: number; readonly right: number }, had: Plate | null, color: string = C.lamp, ships: readonly Mark[] = []): Plate {
  const { z } = e, p = e.p(f.id), r = e.r(f.id), px = phone ? 12 : 18 * z, lines = fold(t, text, (phone ? 120 : 176 * z), px, "serif", 700), h = (lines.length * 1.18 + 0.8) * px;
  t.font = font(px);
  const w = Math.max(...lines.map((q) => t.measureText(q).width)) + 1.5 * px, right = p.x + r + 26 * z, left = p.x - r - 26 * z - w, mid = p.x - w / 2, y = p.y - r * 0.3 - h / 2;
  // The long ship has its cells beside it: its sign hangs over the end of it.
  const free = f.kind === "everythingInItsPlace" ? [{ x: p.x - 60 * z, y: p.y - 82 * z - h }] : [...(color === C.lamp ? [] : [{ x: mid, y: p.y - r - 29 * z - h }]), { x: right, y }, { x: right, y: y + r }, { x: left, y }, { x: left, y: y + r }, { x: mid, y: p.y + r + 46 * z }, { x: mid, y: p.y - r - 24 * z - h }, { x: right, y: y + 2 * r }, { x: left, y: y + 2 * r }, { x: mid, y: p.y + r + 100 * z }];
  const bad = (q: Spot, i: number): number => i + 1000 * (Math.max(0, 8 - q.x) + Math.max(0, q.x + w - page.right + 8) + Math.max(0, page.top + 4 - q.y)) + read.reduce((n, m) => { const into = m.r + 3 * z - Math.hypot(Math.max(q.x - m.x, 0, m.x - q.x - w), Math.max(q.y - m.y, 0, m.y - q.y - h)); return n + (into > 0 ? 100 + into * into : 0); }, 0) + 90 * ships.filter((m) => Math.hypot(Math.max(q.x - m.x, 0, m.x - q.x - w), Math.max(q.y - m.y, 0, m.y - q.y - h)) < 0.8 * m.r).length;
  const at = had ?? free.map((q, i) => ({ q, n: bad(q, i) })).reduce((a, b) => (b.n < a.n ? b : a)).q;
  // Between two ships a line says whose it is.
  const to = { x: Math.max(at.x, Math.min(at.x + w, p.x)), y: Math.max(at.y, Math.min(at.y + h, p.y)) }, far = Math.hypot(to.x - p.x, to.y - p.y) || 1, ring = r + 15 * z;
  if (far > ring && f.kind !== "everythingInItsPlace") { t.strokeStyle = color; t.lineWidth = 1.8 * z; t.beginPath(); t.moveTo(to.x, to.y); t.lineTo(p.x + ((to.x - p.x) / far) * ring, p.y + ((to.y - p.y) / far) * ring); t.stroke(); }
  t.fillStyle = "rgba(13,23,25,.86)"; t.strokeStyle = color; t.lineWidth = 1.8 * z; t.beginPath(); t.roundRect(at.x, at.y, w, h, 3 * z); t.fill(); t.stroke();
  lines.forEach((q, i) => write(t, q, at.x + w / 2, at.y + (0.98 + 1.18 * i) * px, px, color));
  return { x: at.x, y: at.y, w, h };
}
