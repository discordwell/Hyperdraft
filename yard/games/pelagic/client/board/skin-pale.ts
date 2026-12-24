// What is not in the water yet, as pale shapes with the water showing through them: whoever would come with the card in the
// hand, in the place it would take (CLIENT.md 3.1, 3.3), and the kin still to come, at the water's right edge in the order
// of their turns (3.9). An animal in the water is solid; nothing here is one. Their numbers are the page's (water.tsx).

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import type { Board, Coming, Ghost } from "./board.ts";
import { drawFlat } from "./cast.ts";
import type { Measure, Pt } from "./measure.ts";
import { TAU, letter, smooth } from "./measure.ts";
import type { Far, Scene } from "./scene.ts";
import { placeOn, small } from "./saddle.ts";
import { eyeAt, sizeOf } from "./size.ts";
import type { G } from "./skin-paint.ts";
import { ghost } from "./skin-cloud.ts";
import { WATER, bubble, crossed, dots, shut } from "./skin-paint.ts";
import { atTheTop, bites, fishSize, ghostsAt, guardSpot, ruleFoot } from "./stand.ts";

/** An animal that is not there yet: its own drawing, the water showing through it. */
export function pale(g: G, x: { readonly art: string; readonly at: Pt; readonly h: number; readonly f: 1 | -1; readonly rot?: number }, act: Act, alpha: number): void {
  const figure = { art: x.art, x: x.at.x, y: x.at.y, h: x.h, rot: x.rot ?? 0, f: x.f, roll: 0 };
  drawFlat(g, figure, act, alpha);
  drawFlat(g, figure, act, alpha * 0.5, WATER.pale);
}

/** A place that waits for somebody: a dent of light in the water, with a broken edge that runs. */
function nest(g: G, at: Pt, clock: number): void {
  g.save();
  g.translate(at.x, at.y + 6);
  g.scale(1, 0.72);
  const f = g.createRadialGradient(0, 0, 12, 0, 0, 66);
  f.addColorStop(0, "rgba(252,255,245,.4)");
  f.addColorStop(1, "rgba(252,255,245,0)");
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, 66, 0, TAU);
  g.fill();
  g.globalAlpha *= 0.85;
  g.strokeStyle = C.foam;
  g.lineWidth = 3;
  g.setLineDash([9, 9]);
  g.lineDashOffset = -clock * 14;
  g.beginPath();
  g.arc(0, 0, 62, 0, TAU);
  g.stroke();
  g.restore();
}

/** One still to come, where it waits: its turn's number stands over the first of each turn. */
export type Waits = Pt & { readonly art: string; readonly name: string; readonly h: number; readonly turn: number; /** Which of its turn's. */ readonly i: number; /** How near it has come, 0 to 1. */ readonly near: number };
export type Edge = { readonly turns: readonly (Pt & { readonly turn: number; readonly kin: Coming["kin"] })[]; readonly kin: readonly Waits[] };

/** Where the kin still to come wait: one under another down the water's right edge, each turn's under its number, the soonest first. */
export function edgeOf(b: Pick<Board, "comes" | "hunter" | "turn">, m: Measure): Edge {
  const { comes } = b;
  if (atTheTop(b.hunter)) return skyOf(comes, m);
  if (comes.some((c) => c.kin.some(bites))) return darkOf(comes, b.turn, m.phone ? 0 : ruleFoot(b, m) + (b.turn === 1 ? 30 : 0), m);
  const turns: (Pt & { turn: number; kin: Coming["kin"] })[] = [];
  const kin: Waits[] = [];
  const size = (letter(m, 16, 11.5) / m.k) * 1.42;
  const x = m.W - 38;
  const n = comes.reduce((a, c) => a + c.kin.length, 0);
  // Clear of what is said under his life, a rule of his own among it.
  const top = m.phone ? m.y(336) + 34 + (b.hunter?.view?.second != null ? 34 : 0) : Math.max(m.y(336), b.hunter?.own != null ? ruleFoot(b, m) + 8 : 0);
  const foot = m.H - 12;
  // As many as there are stand in what height there is.
  const each = Math.min(50, (foot - top - comes.length * (size + 6)) / Math.max(1, n));
  let y = top;
  for (const c of comes) {
    turns.push({ x, y: y + size / 2, turn: c.turn, kin: c.kin });
    y += size + 2;
    c.kin.forEach((k, i) => {
      const s = sizeOf(k.art, "kin");
      kin.push({ x, y: y + each / 2, art: k.art, name: k.name, h: Math.min(each - 6, (68 * s.h) / s.w), turn: c.turn, i, near: 1 });
      y += each;
    });
    y += 4;
  }
  return { turns, kin };
}

/** Where the small sharks still to come are: a cluster for each turn, off in the dark behind the hunter's kin; the sooner its turn, the nearer and the wider apart, each cluster under its number, and that under what is written of the hunter. */
function darkOf(comes: Board["comes"], turn: number, foot: number, m: Measure): Edge {
  const size = (letter(m, 16, 11.5) / m.k) * 1.42;
  const turns: (Pt & { turn: number; kin: Coming["kin"] })[] = [];
  const kin: Waits[] = [];
  comes.forEach((c, j) => {
    const near = [1, 0.5, 0.26, 0.12][Math.min(3, Math.max(0, c.turn - turn - 1))]!;
    const top = Math.max(m.y(500), foot + 54 + size);
    const deep = top + 104 * j;
    // Of four, the last two are as deep as one another, side by side.
    const at = { x: m.W - 118 - 60 * near - (j > 2 ? 112 : 0), y: Math.min(deep, m.H - 40) };
    turns.push({ x: at.x, y: at.y - 24 - 26 * near - size / 2, turn: c.turn, kin: c.kin });
    c.kin.forEach((k, i) => kin.push({ x: at.x + (i - (c.kin.length - 1) / 2) * (30 + 50 * near), y: at.y + [5, -7, 9][i % 3]! * (0.4 + near), art: k.art, name: k.name, h: 30, turn: c.turn, i, near }));
  });
  return { turns, kin };
}

/** One of them, all that is seen of it so far: its belly's two green lights, in the dark it comes out of. */
export function light(g: G, at: Pt, near: number, clock: number, seed: number): void {
  const r = 2.4 + 5.4 * near;
  const wide = 5 + 8 * near;
  const blink = Math.sin(clock * 0.8 + seed * 2.3) > 0.985 ? 0.2 : 1;
  g.save();
  g.translate(at.x, at.y);
  g.rotate(0.12 * Math.sin(clock * 0.9 + seed));
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, r * 6);
  glow.addColorStop(0, "rgba(169,255,196,.42)");
  glow.addColorStop(1, "rgba(169,255,196,0)");
  g.globalAlpha = 0.5 + 0.5 * near;
  g.fillStyle = glow;
  g.beginPath();
  g.arc(0, 0, r * 6, 0, TAU);
  g.fill();
  g.globalAlpha = 1;
  for (const x of [-wide, wide]) {
    g.beginPath();
    g.ellipse(x, 0, r, r * blink, 0, 0, TAU);
    g.fillStyle = WATER.far;
    g.fill();
    g.strokeStyle = C.ink;
    g.lineWidth = 1 + 1.4 * near;
    g.stroke();
  }
  g.restore();
}

/** Where birds still to come hang: side by side at the top of the water before their flock, the soonest nearest it, each with its turn under it. */
function skyOf(comes: Board["comes"], m: Measure): Edge {
  const size = (letter(m, 16, 11.5) / m.k) * 1.42;
  const kin = comes.flatMap((c) => c.kin.map((k, j) => ({ k, turn: c.turn, j })));
  const pitch = Math.min(78, Math.max(62, size * 1.3));
  const at = kin.map(({ k, turn, j }, i): Waits => {
    const s = sizeOf(k.art, "kin");
    const h = Math.min(92, s.h);
    return { x: m.hunter.x - (m.phone ? 188 : 176) - i * pitch, y: h * 0.5 - 22, art: k.art, name: k.name, h, turn, i: j, near: 1 };
  });
  return { turns: comes.map((c) => ({ x: at.find((q) => q.turn === c.turn)!.x, y: 92 - 22 + size / 2, turn: c.turn, kin: c.kin })), kin: at };
}

/** One that strikes or eats and guards besides (a Grouper, once she plays a trick) stands at the first, and a line runs from it to the strike it guards. */
function alsoGuards(g: G, s: Scene): void {
  for (const f of s.board.fish) {
    const way = f.order.kind === "g" || f.order.guards === undefined ? undefined : s.lanes.get(f.order.guards)?.way;
    const a = s.actor(f.fig);
    if (way === undefined || a === undefined || s.hand?.id === f.id) continue;
    dots(g, a, guardSpot(way, 0, 1, s.m), 40, s.clock, C.foam);
  }
}

/** The small sharks that are only their lights yet, each turn's in a dark of its own. */
function lights(g: G, s: Scene): void {
  const by = new Map<string, Far[]>();
  for (const [key, q] of s.fars) {
    const [turn, i] = key.split("/") as [string, string];
    // Those that have come out of it are in the water, as themselves.
    const came = edgeOf(s.board, s.m).kin.findIndex((k) => k.turn === Number(turn) && k.i === Number(i));
    if (came >= 0 && came < s.arrived) continue;
    by.set(turn, [...(by.get(turn) ?? []), q]);
  }
  for (const [turn, some] of by) {
    const near = some[0]!.k;
    const at = { x: some.reduce((n, q) => n + q.x, 0) / some.length, y: some.reduce((n, q) => n + q.y, 0) / some.length };
    g.save();
    g.translate(at.x, at.y);
    g.scale(1.7, 1);
    const R = 62 + 34 * near;
    const dark = g.createRadialGradient(0, 0, 8, 0, 0, R);
    dark.addColorStop(0, "rgba(10,6,26,.72)");
    dark.addColorStop(0.6, "rgba(10,6,26,.44)");
    dark.addColorStop(1, "rgba(10,6,26,0)");
    g.fillStyle = dark;
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.fill();
    g.restore();
    some.forEach((q, i) => light(g, { x: q.x + (s.calm ? 0 : 5 * Math.sin(s.clock * 0.7 + i * 2 + Number(turn))), y: q.y + (s.calm ? 0 : 3 * Math.sin(s.clock * 1.1 + i * 1.7)) }, q.k, s.calm ? 0 : s.clock, i + Number(turn)));
  }
}

/** The pale shapes in the water, each since when, by whom they are: whom she would bring by one play or another is one shape. */
type Pale = { readonly since: number; readonly x: Ghost; readonly p: Pt; readonly from: Ghost["from"] | undefined; went: number | null };
const pales = new WeakMap<Scene, Map<string, Pale>>();
/** How long one takes to be seen and to be gone, in seconds. */
const SEEN = 0.12;

/**
 * One that would come and go with the card, since the floor is full and it is the smallest: as plain as one of hers that is
 * pushed out, tipped over and its eye crossed. Regression (a stranger's whole run, 2026-12-23): it was a breath of a shape on
 * the sand, the ink was given for a ghost, and none was there.
 */
function doomed(g: G, art: string, at: Pt, size: { readonly w: number; readonly h: number }, act: Act, clock: number): void {
  const rot = -0.3;
  // A ghost of the ink is her own shape in ink, here as in the water.
  if (art === "maren") return ghost(g, act, { ...at, ...size, rot, f: 1 }, clock, 1, 1, 0.7);
  pale(g, { art, at, h: size.h, f: 1, rot }, act, 0.8);
  const e = eyeAt(art);
  if (e === null) return;
  const [ex, ey] = [e.x * size.w, e.y * size.h];
  crossed(g, at.x + ex * Math.cos(rot) - ey * Math.sin(rot), at.y + ex * Math.sin(rot) + ey * Math.cos(rot), Math.max(e.r * size.h * 1.12, 7.5), 1);
}

/** One of them, where it is by now: `k` of it to be seen. */
function paintOne(g: G, s: Scene, act: Act, w: Pale, k: number): void {
  const { m, clock } = s;
  const { x, since, from } = w;
  // Out of the card that was let go to the place it waits in, slowing as it gets there.
  const t = from === undefined || from.ms === 0 || s.calm ? 1 : Math.min(1, ((clock - since) * 1000) / from.ms);
  const left = (1 - t) ** 2.6;
  const p = from === undefined ? w.p : { x: w.p.x + (from.x - w.p.x) * left, y: w.p.y + (from.y - w.p.y) * left };
  const bob = s.calm ? 0 : 3 * Math.sin(clock * 1.9 + (x.late ? x.id : 0));
  g.save();
  g.globalAlpha *= k;
  if (!x.goes && !x.sleeps) nest(g, w.p, clock);
  const size = fishSize(x);
  if (x.goes) {
    doomed(g, x.art, { x: p.x, y: p.y + bob }, { w: size.w * 0.92, h: size.h * 0.92 }, act, clock);
    return g.restore();
  }
  pale(g, { art: x.art, at: { x: p.x, y: p.y + bob }, h: size.h * 0.92, f: from !== undefined && t < 0.9 && from.x > w.p.x + 40 ? -1 : 1 }, act, x.late ? 0.5 : from !== undefined ? 0.8 : 0.66);
  if (x.sleeps) {
    // Regression (the lead, 2026-12-22): it hung there with an open eye, was let go in front of a strike, slept, and the strike came through.
    bubble(g, p.x, p.y + bob, Math.min(Math.max(size.w, size.h) * 0.52, Math.max(m.col * 0.5, p.x - m.left - m.col)), clock, 1);
    const e = eyeAt(x.art);
    if (e !== null) shut(g, p.x + e.x * size.w * 0.92, p.y + bob + e.y * size.h * 0.92, Math.max(e.r * size.h * 0.92, 4), 0, 1);
  }
  g.restore();
}

/** Every pale shape there is now, and those that are going: none is there, or gone, from one frame to the next. */
export function paintPale(g: G, s: Scene, act: Act): void {
  const { m, board: b, clock } = s;
  alsoGuards(g, s);
  const at = ghostsAt(b as Board, s.spots, m);
  const were = pales.get(s) ?? new Map<string, Pale>();
  pales.set(s, were);
  const here = new Set<string>();
  b.ghosts.forEach((x, i) => {
    const p = at.get(x.id);
    if (p === undefined) return;
    const key = `${x.art}:${b.ghosts.slice(0, i).filter((o) => o.art === x.art).length}`;
    here.add(key);
    const was = were.get(key);
    const since = was === undefined || was.went !== null ? clock : was.since;
    were.set(key, { since, x, p, from: x.from ?? was?.from, went: null });
  });
  for (const [key, w] of were) {
    if (!here.has(key)) w.went ??= clock;
    const gone = w.went === null ? 0 : (clock - w.went) / SEEN;
    if (gone >= 1 || (gone > 0 && s.calm)) were.delete(key);
    else paintOne(g, s, act, w, s.calm ? 1 : Math.min(1, (clock - w.since) / SEEN) * (1 - gone));
  }
  lights(g, s);
  // Nobody comes any more once their hunter is beaten.
  const end = b.hunter === null ? null : (s.actor(b.hunter.fig)?.end ?? null);
  const come = end === null ? 1 : 1 - smooth(end.hold, end.hold + 0.4, clock - end.at);
  if (come > 0.02) for (const k of edgeOf(b, m).kin.slice(s.arrived)) if (!bites(k)) pale(g, { art: k.art, at: { x: k.x, y: k.y + (s.calm ? 0 : 1.6 * Math.sin(clock * 1.1 + k.y)) }, h: k.h, f: -1 }, act, 0.55 * come);
}

/** A guest in the hand on the back it would ride: over the one that carries it, which is in the water already. */
export function paintBoarding(g: G, s: Scene, act: Act): void {
  for (const f of s.board.fish) f.riders.forEach((x, i) => {
    const host = s.actor(f.fig);
    if (!x.pale || host === undefined) return;
    const size = fishSize(x);
    const p = placeOn(host, size, i, f.riders.length, s.m, s.calm ? 0 : 0.12 + 0.08 * Math.sin(s.clock * 2.4));
    pale(g, { art: x.art, at: p, h: size.h * small(s.m) * host.s, f: host.f < 0 ? -1 : 1, rot: p.rot }, act, 0.8);
  });
}
