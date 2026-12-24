// What stands about the ships: their names, what they burn off her, and the three that are no ship and have no
// painting. The cable is hauled in length by length; the last ship is as long as she is, with one warm cell that moves.

import type { Spot } from "./arms-types.ts";
import { ROPES } from "./chains.ts";
import { fine } from "./finger.ts";
import { C, fold, font, grounded, write } from "./ink.ts";
import type { Mark } from "./marks.ts";
import type { Fight, Foe } from "./seam.ts";

/** Where the board has things, and how large. */
export type Eye = { readonly z: number; readonly now: number; readonly calm: boolean; p(id: string): Spot; /** Where it stands what it burns. */ burns(f: Foe): Spot; /** Where a chain has its hook in her. */ hook(f: Foe): Spot; /** How far under its ring a ship has its name, on a plate of its own; left out, well under it. */ readonly under?: number; /** Where stands what it takes to catch it. */ top(f: Foe): Spot; r(id: string): number; rib(n: number): Spot; /** Where something stands that is in front of a rib. */ front(n: number): Spot };
/** Drawn here, and not by the painted ships. */
export const DRAWN: ReadonlySet<string> = new Set(["cable", "chain", "station", "everythingInItsPlace"]);

/** The long ship is as long as she is: put in front of a rib it stays where it is, and one slab of it hangs down there. */
export const moved = (f: Foe): boolean => f.rib !== null && f.kind !== "everythingInItsPlace";

export const lit = (f: Foe): boolean => f.acts.some((a) => a.t === "shot" && (a.in ?? 0) <= 0);
export const next = (f: Foe): boolean => !lit(f) && f.acts.some((a) => a.t === "load" || a.t === "shot");
/** What the heat of a ship takes off her each turn, whoever holds it. */
export const grazes = (f: Foe): number => f.acts.reduce((n, a) => n + (a.t === "graze" ? (a.n ?? 0) : 0), 0);
/** How near a ship on a cable has been brought: 0 as far off as it began, 1 there is no cable. */
export const near = (v: Fight): number => { const c = v.foes.find((f) => f.kind === "cable"); return c === undefined ? 1 : 1 - c.hull / Math.max(1, c.max); };

/** Under the ships: the cable, and the long hull with its windows. */
export function behind(g: CanvasRenderingContext2D, v: Fight, e: Eye, alpha: (id: string) => number, painted: boolean, shutters: boolean): void {
  const rope = v.foes.find((f) => ROPES[f.kind] !== undefined), far = v.foes.find((f) => f.kind === ROPES[rope?.kind ?? ""]), long = v.foes.find((f) => f.kind === "everythingInItsPlace"), windows = v.foes.filter((f) => f.kind === "station");
  if (rope !== undefined && !painted) { g.save(); g.globalAlpha = alpha(rope.id); cable(g, rope, far === undefined ? null : e.p(far.id), e, rope.kind === "chain" ? e.hook(rope) : hooked(e)); g.restore(); }
  if (long !== undefined) hull(g, long, windows, e, painted);
  for (const w of windows) { g.save(); g.globalAlpha = alpha(w.id); port(g, w, e, painted && shutters); g.restore(); }
}

/** Where the cable has its hook in her: on her back, over the second rib. */
export const hooked = (e: Pick<Eye, "z" | "rib">): Spot => { const her = e.rib(1); return { x: her.x + 60 * e.z, y: her.y - 166 * e.z }; };
function cable(g: CanvasRenderingContext2D, f: Foe, ship: Spot | null, e: Eye, end: Spot): void {
  const { z } = e, p = e.p(f.id), r = e.r(f.id) * (f.kind === "chain" ? 0.5 : 1);
  const at = (a: Spot, b: Spot, sag: number, q: number): Spot => ({ x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q + sag * 4 * q * (1 - q) });
  const way: Spot[] = [];
  if (ship !== null) for (let i = 0; i < 24; i++) way.push(at(ship, p, 34 * z, i / 24));
  for (let i = 0; i <= 16; i++) way.push(at(p, end, 22 * z, i / 16));
  g.lineCap = "round"; g.lineJoin = "round";
  for (const [w, c] of [[13, "#07090c"], [8, "#4a5664"], [2.5, "rgba(214,234,255,.55)"]] as const) { g.lineWidth = w * z; g.strokeStyle = c; g.beginPath(); way.forEach((q, i) => (i === 0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y))); g.stroke(); }
  // One band for each length that is still out.
  for (let i = 0; i < f.max; i++) {
    const q = way[Math.round(((i + 0.8) / (f.max + 0.6)) * (way.length - 1))] as Spot, out = i < f.hull;
    g.fillStyle = out ? C.flesh : "rgba(235,228,216,.18)"; g.beginPath(); g.arc(q.x, q.y, (out ? 7.5 : 4) * z, 0, 7); g.fill();
  }
  g.fillStyle = "#0b0d11"; g.beginPath(); g.arc(p.x, p.y, r * 0.92, 0, 7); g.fill();
  for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? "#2a323b" : "#6a7887"; g.lineWidth = r * 0.13; g.beginPath(); g.arc(p.x, p.y, r * (0.9 - i * 0.15), 0, 7); g.stroke(); }
}

/** The lines Ulla has left on ships, from the post on her back to each, and under its hull: a strand for every hand that slipped there (asked for so, 2026-12-23). */
export function moorings(g: CanvasRenderingContext2D, v: Fight, e: Eye, alpha: (id: string) => number): void {
  const post = hooked(e), { z } = e;
  let any = false;
  for (const f of v.foes) {
    const strands = Math.min(6, Math.ceil(Number(f.memo?.["lines"] ?? 0) / 2));
    if (strands === 0) continue;
    any = true;
    const p = e.p(f.id), r = e.r(f.id), far = Math.hypot(p.x - post.x, p.y - post.y) || 1, end = { x: p.x + ((post.x - p.x) / far) * r * 0.1, y: p.y + ((post.y - p.y) / far) * r * 0.1 };
    g.save(); g.globalAlpha = alpha(f.id); g.lineCap = "round";
    for (let i = 0; i < strands; i++) {
      const off = (i - (strands - 1) / 2) * 13 * z, sag = (20 + 9 * i) * z + (e.calm ? 0 : Math.sin(e.now * 1.3 + i * 1.9) * 2.5 * z), to = { x: end.x + off, y: end.y + Math.abs(off) * 0.3 }, mid = { x: (post.x + to.x) / 2 + off * 0.4, y: (post.y + to.y) / 2 + sag * 2 };
      for (const [w, c] of [[7, "#07090c"], [4.2, C.flesh], [1.3, "rgba(255,244,230,.6)"]] as const) { g.lineWidth = w * z; g.strokeStyle = c; g.beginPath(); g.moveTo(post.x, post.y); g.quadraticCurveTo(mid.x, mid.y, to.x, to.y); g.stroke(); }
    }
    g.restore();
  }
  if (any) { g.fillStyle = "#e9dfcf"; g.strokeStyle = "#07090c"; g.lineWidth = 2.5 * z; g.beginPath(); g.arc(post.x, post.y, 10 * z, 0, 7); g.fill(); g.stroke(); }
}

/** From where to where the long ship reaches: past the last of its windows. */
const reaches = (f: Foe, windows: readonly Foe[], e: Pick<Eye, "z" | "p" | "r">): readonly [number, number] => { const p = e.p(f.id), r = e.r(f.id); return [p.x - r - 40 * e.z, windows.reduce((x, w) => (moved(w) ? x : Math.max(x, e.p(w.id).x + e.r(w.id))), p.x + r) + 74 * e.z]; };
/** Where the picture of it goes: along the row of its shutters, a little past the first and the last of them. Drawn as a wall before the whole sky it lay over her and over every number (2026-12-23). */
export const longship = (f: Foe, windows: readonly Foe[], e: Pick<Eye, "z" | "p" | "r">): { readonly at: Spot; readonly r: number } => { const [left, right] = reaches(f, windows, e); return { at: { x: (left + right) / 2, y: e.p(f.id).y }, r: (right - left) / 2.85 }; };

function hull(g: CanvasRenderingContext2D, f: Foe, windows: readonly Foe[], e: Eye, painted: boolean): void {
  const { z } = e, p = e.p(f.id), [left, right] = reaches(f, windows, e), top = p.y - 74 * z, low = p.y + 74 * z, row = 13 * z;
  if (f.rib !== null) {
    const s = e.front(f.rib), w = 74 * z, h = 30 * z;
    g.fillStyle = "#171b21"; g.strokeStyle = "rgba(141,160,179,.7)"; g.lineWidth = 2 * z;
    for (const x of [-46, 34]) g.fillRect(s.x + x * z, p.y, 12 * z, s.y - p.y);
    g.beginPath(); g.roundRect(s.x - w, s.y - h, 2 * w, 2 * h, 5 * z); g.fill(); g.stroke();
    g.fillStyle = "#050709"; for (const x of [-52, -14, 24]) { g.beginPath(); g.rect(s.x + x * z, s.y - 13 * z, 28 * z, 26 * z); g.fill(); g.stroke(); }
  }
  if (painted) return;
  g.save();
  g.beginPath(); g.moveTo(left, p.y - 12 * z); g.lineTo(left + 70 * z, top); g.lineTo(right - 30 * z, top); g.lineTo(right, top + 26 * z); g.lineTo(right, low - 20 * z); g.lineTo(right - 40 * z, low); g.lineTo(left + 110 * z, low); g.lineTo(left, p.y + 24 * z); g.closePath();
  const c = g.createLinearGradient(0, top, 0, low); c.addColorStop(0, "#394450"); c.addColorStop(0.2, "#171b21"); c.addColorStop(0.7, "#0b0d11"); c.addColorStop(1, "#1d242d");
  g.fillStyle = c; g.fill(); g.lineWidth = 2 * z; g.strokeStyle = "rgba(141,160,179,.7)"; g.stroke();
  // Ninety guns in rows, every window dark.
  g.clip(); g.fillStyle = "rgba(141,160,179,.2)";
  for (let i = 0; i < 45; i++) for (const y of [top + row, low - row * 1.8]) g.fillRect(left + 86 * z + ((right - left - 140 * z) * i) / 45, y, 7 * z, 9 * z);
  g.restore();
}

function port(g: CanvasRenderingContext2D, f: Foe, e: Eye, painted: boolean): void {
  const p = e.p(f.id), r = e.r(f.id), on = lit(f), soon = next(f), w = r * 1.36, h = r * 1.1;
  if (on) { const c = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.4); c.addColorStop(0, "rgba(255,214,128,.75)"); c.addColorStop(0.4, "rgba(255,180,84,.28)"); c.addColorStop(1, "rgba(255,170,70,0)"); g.fillStyle = c; g.beginPath(); g.arc(p.x, p.y, r * 2.4, 0, 7); g.fill(); }
  if (painted) return;
  const frame = (): void => { g.beginPath(); g.rect(p.x - w / 2, p.y - h / 2, w, h); };
  g.fillStyle = on ? "#ffcf7a" : soon ? "#33281a" : "#050709"; frame(); g.fill();
  g.lineWidth = r * 0.09; g.strokeStyle = on ? "#fff0cf" : soon ? C.lamp : "#56636f"; if (soon) g.setLineDash([r * 0.2, r * 0.16]); frame(); g.stroke(); g.setLineDash([]);
  g.lineWidth = r * 0.05; g.strokeStyle = "#0b0d11"; g.beginPath(); g.moveTo(p.x, p.y - h / 2); g.lineTo(p.x, p.y + h / 2); g.stroke();
}

/** What is written at a ship besides its number: who it is, and the little it takes from her whatever she does. */
/** `by`: who has just called it. `n`: what it burns off her this turn, in a word: a drop with "−2" at a ship was read as what the ship loses (2026-12-22). `up`: so much higher stands what is under it. */
export function tag(t: CanvasRenderingContext2D, f: Foe, name: string, by: string | null, held: boolean, n: number, phone: boolean, e: Eye, far: string | null = null, up = 0): void {
  const { z } = e, p = e.p(f.id), r = e.r(f.id);
  if (n > 0) { const m = e.burns(f); grounded(t, `burns ${n}`, m.x, m.y, fine(phone, z, 17), "#ffb3a5", 700); }
  // No hand gets there: said under its name, on a phone and where something with a number lies there at the top of its ring (asked for so by the lead, 2026-12-22).
  if (far !== null && f.kind !== "station") { const size = fine(phone, z), top = name === ""; grounded(t, phone ? far.replace(/ (gets there|this turn)$/, "") : far, p.x, phone ? e.top(f).y : top ? Math.max(76 * z, p.y - r - 15 * z) : p.y - up + r + (by === null ? 51 * z : 71 * z), size, C.bone); }
  // On a phone only what is no ship says what it is; a hand has the room under a ship it holds.
  if (held || (phone && !DRAWN.has(f.kind))) return;
  // Its links are counted, and its number stands on them.
  if (f.kind === "chain") return;
  const says = f.kind === "station" ? (lit(f) ? `${name}, open` : next(f) ? `${name}, open next` : name) : name;
  const y = p.y - up + (f.kind === "everythingInItsPlace" ? 96 * z : r + (e.under ?? 31) * z), px = fine(phone, z);
  if (name === "") return;
  // The hook and her fin are below it. A hand of 8 was put on it, and it went from 6 to 5: how much a hand does is said (2026-12-22).
  if (f.kind === "cable") { write(t, `${f.hull} to haul in: 1 a hand, each turn`, p.x, Math.max(phone ? 43 : 76 * z, p.y - r - 34 * z), px, C.lamp, "center", "sans", 400); return; }
  if (e.under !== undefined && f.kind !== "station") grounded(t, says, p.x, y, px, C.bone, 400); else write(t, says, p.x, y, px, f.kind === "station" && lit(f) ? C.lamp : C.bone, "center", "sans", 400);
  if (by !== null) write(t, `Sent by ${by}`, p.x, y + 1.25 * px, px, C.lamp, "center", "sans", 400);
}

/** Where a sign stands: its corner and its size. */
export type Plate = Spot & { readonly w: number; readonly h: number };
/** What a ship forbids or does without a number, on a sign beside it: where it lies on nothing of `read`, and on none of the other `ships`, whose it would seem; or `had`, where it stood. Where that is. `hulls`: the numbers of the other ships, which a tall one never covers. */
export function sign(t: CanvasRenderingContext2D, f: Foe, text: string, phone: boolean, e: Eye, read: readonly Mark[], page: { readonly top: number; readonly right: number }, had: Plate | null, color: string = C.lamp, ships: readonly Mark[] = [], hulls: readonly Mark[] = []): Plate {
  const { z } = e, p = e.p(f.id), r = e.r(f.id), px = fine(phone, z, 18), lines = fold(t, text, (phone ? 120 : 176 * z), px, "serif", 700), h = (lines.length * 1.18 + 0.8) * px;
  t.font = font(px);
  const w = Math.max(...lines.map((q) => t.measureText(q).width)) + 1.5 * px, right = p.x + r + 26 * z, left = p.x - r - 26 * z - w, mid = p.x - w / 2, y = p.y - r * 0.3 - h / 2;
  // The long ship has its windows beside it: its sign hangs over its bow.
  const free = f.kind === "everythingInItsPlace" ? [{ x: p.x - 60 * z, y: p.y - 82 * z - h }] : [...(color === C.lamp ? [] : [{ x: mid, y: p.y - r - 29 * z - h }]), { x: right, y }, { x: right, y: y + r }, { x: left, y }, { x: left, y: y + r }, { x: mid, y: p.y + r + 46 * z }, { x: mid, y: p.y - r - 24 * z - h }, { x: right, y: y + 2 * r }, { x: left, y: y + 2 * r }, { x: mid, y: p.y + r + 100 * z }];
  const on = (q: Spot, m: Mark): boolean => Math.hypot(Math.max(q.x - m.x, 0, m.x - q.x - w), Math.max(q.y - m.y, 0, m.y - q.y - h)) < m.r;
  const bad = (q: Spot, i: number): number => i + (lines.length > 3 && hulls.some((m) => on(q, m)) ? 5000 : 0) + 1000 * (Math.max(0, 8 - q.x) + Math.max(0, q.x + w - page.right + 8) + Math.max(0, page.top + 4 - q.y)) + read.reduce((n, m) => { const into = m.r + 3 * z - Math.hypot(Math.max(q.x - m.x, 0, m.x - q.x - w), Math.max(q.y - m.y, 0, m.y - q.y - h)); return n + (into > 0 ? 100 + into * into : 0); }, 0) + 90 * ships.filter((m) => Math.hypot(Math.max(q.x - m.x, 0, m.x - q.x - w), Math.max(q.y - m.y, 0, m.y - q.y - h)) < 0.8 * m.r).length;
  const at = had ?? free.map((q, i) => ({ q, n: bad(q, i) })).reduce((a, b) => (b.n < a.n ? b : a)).q;
  // Between two ships a line says whose it is.
  const to = { x: Math.max(at.x, Math.min(at.x + w, p.x)), y: Math.max(at.y, Math.min(at.y + h, p.y)) }, far = Math.hypot(to.x - p.x, to.y - p.y) || 1, ring = r + 15 * z;
  if (far > ring && f.kind !== "everythingInItsPlace") { t.strokeStyle = color; t.lineWidth = 1.8 * z; t.beginPath(); t.moveTo(to.x, to.y); t.lineTo(p.x + ((to.x - p.x) / far) * ring, p.y + ((to.y - p.y) / far) * ring); t.stroke(); }
  t.fillStyle = "rgba(13,23,25,.86)"; t.strokeStyle = color; t.lineWidth = 1.8 * z; t.beginPath(); t.roundRect(at.x, at.y, w, h, 3 * z); t.fill(); t.stroke();
  lines.forEach((q, i) => write(t, q, at.x + w / 2, at.y + (0.98 + 1.18 * i) * px, px, color));
  return { x: at.x, y: at.y, w, h };
}
