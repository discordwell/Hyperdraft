// What stands about the ships: their names, what they burn off her, and the cable, that is no ship and has no painting: it is
// hauled in length by length. The wall of Absolute and its shutters are in gates.ts.

import type { Spot } from "./arms-types.ts";
import { ROPES } from "./chains.ts";
import { fine } from "./finger.ts";
import { C, fold, font, grounded, write } from "./ink.ts";
import type { Mark } from "./marks.ts";
import type { Fight, Foe } from "./seam.ts";

/** Where the board has things, and how large. */
export type Eye = { readonly z: number; readonly now: number; readonly calm: boolean; p(id: string): Spot; /** Where it stands what it burns. */ burns(f: Foe): Spot; /** Where a chain has its hook in her. */ hook(f: Foe): Spot; /** How far under its ring a ship has its name, on a plate of its own; left out, well under it. */ readonly under?: number; /** Where stands what it takes to catch it. */ top(f: Foe): Spot; r(id: string): number; rib(n: number): Spot; /** Where something stands that is in front of a rib. */ front(n: number): Spot };
/** Drawn by the board, and not by the painted ships. */
export const DRAWN: ReadonlySet<string> = new Set(["cable", "chain", "station", "everythingInItsPlace"]);

/** Rank and the four before it: they stand side by side in one file, all of the same stone, each as wide as it has slabs (asked for so, 2026-12-24). */
export const RANK = "knowYourStation", inFile = (f: Foe): boolean => f.kind === RANK || f.kind.startsWith("turret"), filed = (v: Fight): boolean => v.foes.some((f) => f.kind === RANK) && v.foes.every(inFile);

/** Absolute is a wall: put in front of a rib it stays where it is, and one block of it hangs down there (`gates.ts`). */
export const moved = (f: Foe): boolean => f.rib !== null && f.kind !== "everythingInItsPlace";

export const lit = (f: Foe): boolean => f.acts.some((a) => a.t === "shot" && (a.in ?? 0) <= 0);
export const next = (f: Foe): boolean => !lit(f) && f.acts.some((a) => a.t === "load" || a.t === "shot");
/** What the heat of a ship takes off her each turn, whoever holds it. */
export const grazes = (f: Foe): number => f.acts.reduce((n, a) => n + (a.t === "graze" ? (a.n ?? 0) : 0), 0);
/** How near a ship on a cable has been brought: 0 as far off as it began, 1 there is no cable. */
export const near = (v: Fight): number => { const c = v.foes.find((f) => f.kind === "cable"); return c === undefined ? 1 : 1 - c.hull / Math.max(1, c.max); };

/** Under the ships: the cable. */
export function behind(g: CanvasRenderingContext2D, v: Fight, e: Eye, alpha: (id: string) => number, painted: boolean): void {
  const rope = v.foes.find((f) => ROPES[f.kind] !== undefined), far = v.foes.find((f) => f.kind === ROPES[rope?.kind ?? ""]);
  if (rope !== undefined && !painted) { g.save(); g.globalAlpha = alpha(rope.id); cable(g, rope, far === undefined ? null : e.p(far.id), e, rope.kind === "chain" ? e.hook(rope) : hooked(e)); g.restore(); }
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

/** One taut line from the ship a hand holds to each of those that pull no more than it does (Convoy Line: asked for so, 2026-12-24). `since`: when it went out to that one; a line that would only be there if one let go is pale. */
export function convoy(g: CanvasRenderingContext2D, all: readonly { readonly from: string; readonly to: string; readonly since: number | null }[], e: Eye, alpha: (id: string) => number): void {
  const { z } = e;
  for (const { from, to, since } of all) {
    const a = e.p(from), b = e.p(to), far = Math.hypot(b.x - a.x, b.y - a.y) || 1, x = (b.x - a.x) / far, y = (b.y - a.y) / far, age = e.calm || since === null ? 9 : e.now - since, out = Math.min(1, age / 0.16);
    // From ring to ring; it goes out, catches, and hums.
    const p = { x: a.x + x * e.r(from), y: a.y + y * e.r(from) }, q = { x: b.x - x * e.r(to) * 0.55, y: b.y - y * e.r(to) * 0.55 }, end = { x: p.x + (q.x - p.x) * out, y: p.y + (q.y - p.y) * out };
    const hums = age < 0.16 ? 0 : 15 * z * Math.exp(-4.5 * (age - 0.16)) * Math.sin(46 * (age - 0.16)), mid = { x: (p.x + end.x) / 2 - y * hums * 2, y: (p.y + end.y) / 2 + x * hums * 2 };
    g.save(); g.globalAlpha = Math.min(alpha(from), alpha(to)) * (since === null ? 0.6 : 1); g.lineCap = "round";
    for (const [w, c] of [[7, "#07090c"], [4, "#8b98a6"], [1.4, "rgba(232,242,250,.8)"]] as const) { g.lineWidth = w * z; g.strokeStyle = c; g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(mid.x, mid.y, end.x, end.y); g.stroke(); }
    if (out === 1) { g.fillStyle = "#8b98a6"; g.strokeStyle = "#07090c"; g.lineWidth = 2 * z; g.beginPath(); g.arc(q.x, q.y, 6 * z, 0, 7); g.fill(); g.stroke(); }
    g.restore();
  }
}

/** The line of a hand that has a ship in tow, round what stands before the bay by her tail and made fast about her tail: that is why no hand on the ship takes a place (In Tow: asked for so, 2026-12-24). `since`: as at `convoy`. `tail`: where she is thinnest, and how thick there. */
export function towline(g: CanvasRenderingContext2D, all: readonly { readonly hand: Spot; /** What it is wound round on its way; null: the ship itself is by her tail. */ readonly round: string | null; readonly since: number | null }[], tail: Spot & { readonly thick: number }, e: Eye): void {
  const { z } = e, strokes = [[8.5, "#07090c"], [5.2, "#8b98a6"], [1.6, "rgba(232,242,250,.8)"]] as const;
  const rope = (way: () => void): void => { for (const [w, c] of strokes) { g.lineWidth = w * z; g.strokeStyle = c; g.beginPath(); way(); g.stroke(); } };
  for (const { hand, round, since } of all) {
    const age = e.calm || since === null ? 9 : e.now - since, out = Math.min(1, age / 0.22), hums = out < 1 ? 0 : 10 * z * Math.exp(-4 * (age - 0.22)) * Math.sin(40 * (age - 0.22));
    const p = round === null ? null : e.p(round), r = round === null ? 0 : e.r(round) * 0.62, stops = [hand, ...(p === null ? [] : [{ x: p.x - 0.4 * r, y: p.y + 0.2 * r }]), tail];
    g.save(); g.globalAlpha = since === null ? 0.6 : 1; g.lineCap = "round"; g.lineJoin = "round";
    stops.slice(1).forEach((b, i) => { const a = stops[i] as Spot, x = a.x + (b.x - a.x) * out, y = a.y + (b.y - a.y) * out, sag = (0.09 * Math.hypot(b.x - a.x, b.y - a.y) + hums) * out; rope(() => { g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + x) / 2, (a.y + y) / 2 + 2 * sag, x, y); }); });
    if (out === 1) {
      // Twice round what it is made fast to, three times about her tail.
      if (p !== null) /* clear of its number */ for (const by of [-0.55, -0.22]) rope(() => { g.moveTo(p.x + by * r - 0.12 * r, p.y - r); g.quadraticCurveTo(p.x + by * r + 0.16 * r, p.y, p.x + by * r - 0.05 * r, p.y + r); });
      for (const by of [-9, 0, 9]) rope(() => { g.moveTo(tail.x + (by + 3) * z, tail.y - 0.55 * tail.thick); g.quadraticCurveTo(tail.x + (by - 5) * z, tail.y, tail.x + (by - 1) * z, tail.y + 0.55 * tail.thick); });
    }
    g.restore();
  }
}

/** What is written at a ship besides its number: who it is, and the little it takes from her whatever she does. */
/** `by`: who has just called it. `n`: what it burns off her this turn, in a word: a drop with "−2" at a ship was read as what the ship loses (2026-12-22). `up`: so much higher stands what is under it. */
export function tag(t: CanvasRenderingContext2D, f: Foe, name: string, by: string | null, held: boolean, n: number, phone: boolean, e: Eye, far: string | null = null, up = 0): void {
  const { z } = e, p = e.p(f.id), r = e.r(f.id);
  if (n > 0) { const m = e.burns(f); grounded(t, `burns ${n}`, m.x, m.y, fine(phone, z, 17), "#ffb3a5", 700); }
  // No hand can grab it: said under its name, on a phone and where something with a number lies there at the top of its ring (asked for so by the lead, 2026-12-22).
  if (far !== null && f.kind !== "station") { const size = fine(phone, z), top = name === ""; grounded(t, phone ? far.replace(/ this turn$/, "") : far, p.x, phone ? e.top(f).y : top ? Math.max(76 * z, p.y - r - 15 * z) : p.y - up + r + (by === null ? 51 * z : 71 * z), size, C.bone); }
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
