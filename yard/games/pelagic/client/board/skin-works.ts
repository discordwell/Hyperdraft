// How what a card of hers does looks on its way: her own arm, which unrolls from its root to its end as an octopus's does;
// hot water in one hard jet, or up from under a body in a column; the bed torn open; her ink; and something small out of
// the card, that hangs on by its teeth. The hand everything here is drawn in: flat colour with the animals' ink round it.
// What is where is works.ts's; how it lands, skin-blows.ts's.

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { force } from "../blow.ts";
import { FIG } from "../shape.tsx";
import type { Figure } from "./cast.ts";
import { limb } from "./ink/skin-arms.ts";
import type { Pt, Way } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth, swimway, wayThrough } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import { sizeOf } from "./size.ts";
import type { G, Look } from "./skin-paint.ts";
import { current, inkCloud, late } from "./skin-paint.ts";
import type { Work } from "./works.ts";
import { ARMS, armRoot, low, passed, run, siphon } from "./works.ts";

/** Water hot enough to hurt, the bed's own silt as it is torn up, and her ink. */
const HOT: Look = { tail: "rgba(255,232,190,.5)", mid: "rgba(255,176,98,.92)", head: "rgba(244,104,52,.96)", edge: "#fff6dc", dart: "#fffbe0", still: "rgba(255,246,220,.6)" };
const TORN: Look = { tail: "rgba(58,40,52,.95)", mid: "rgba(112,78,74,.95)", head: "rgba(196,140,98,.95)", edge: "#f6e3bd", dart: "#ffe9c4", still: "rgba(246,227,189,.6)" };
const SENT: Look = { tail: "rgba(255,255,248,0)", mid: "rgba(255,252,236,.6)", head: "rgba(255,248,220,.95)", edge: "#fffdf2", dart: "#ffffff", still: "rgba(255,255,248,.6)" };
const INKY: Look = { tail: "rgba(62,34,82,.55)", mid: "rgba(46,24,62,.94)", head: "rgba(26,12,38,.97)", edge: "#cbb2f3", dart: "#b89ae0", still: "rgba(203,178,243,.5)" };

const frac = (x: number): number => x - Math.floor(x);

// ---- her own arm ---------------------------------------------------------------------------------------------------------

/** Points along an arm: as many as it is long. */
const STEP = 17;
/** How long a piece of its end stays rolled up in a fist. */
const FIST = 210;
/**
 * Her arm from its root along `way`, `v` of the way there: what of it has unrolled lies along the way, and the rest is
 * still rolled up at the end of that, so that the roll runs out along it and its end is thrown at what it reaches for.
 * `fist`: so much of it never unrolls.
 */
export function unrolled(way: Way, v: number, clock: number, o: { readonly slack?: number; readonly fist?: number } = {}): Pt[] {
  const { slack = 0, fist = 0 } = o;
  // It is as long as it must be: short and thick rolled up, and drawn out as it goes.
  const out = way.len * lerp(0.13, 1, v);
  const long = Math.max(way.len * lerp(0.5, 1, v), out + fist);
  const rest = long - out;
  const turn = Math.max(6.6 * clamp(rest / (0.36 * way.len)) ** 0.7, fist > 0 ? 8.2 : 0);
  const n = Math.max(54, Math.round(long / STEP));
  const pts: Pt[] = [];
  let at = along(way, out);
  let [x, y, heading] = [at.x, at.y, Math.atan2(at.dy, at.dx)];
  const step = long / n;
  for (let i = 0; i <= n; i++) {
    const s = i * step;
    if (s <= out) {
      const q = along(way, s);
      const w = (7 + 26 * slack) * Math.sin(Math.PI * clamp(s / out)) * Math.sin(s / 74 - clock * 13);
      pts.push({ x: q.x - q.dy * w, y: q.y + q.dx * w });
      continue;
    }
    const r = (s - out) / rest;
    heading -= (turn * (0.45 + 1.1 * r) * step) / rest;
    x += Math.cos(heading) * step;
    y += Math.sin(heading) * step;
    pts.push({ x, y });
  }
  return pts;
}

/** The first point of an arm that is clear of her body; -1 where none is. */
export const outOf = (M: Pick<Actor, "x" | "y" | "w" | "h">, pts: readonly Pt[]): number => pts.findIndex((q) => ((q.x - M.x) / (M.w * 0.42)) ** 2 + ((q.y - M.y) / (M.h * 0.42)) ** 2 > 1);

/** How it goes to a place, in an arc as high as there is water over that. */
function wayTo(root: Pt, to: Pt): Way {
  const [dx, dy] = [to.x - root.x, to.y - root.y];
  const far = (Math.hypot(dx, dy) || 1) * clamp((to.y - 170) / 160, -0.4, 1);
  return swimway(root, { x: root.x + dx * 0.3 + 10, y: root.y + dy * 0.12 - far * 0.13 }, { x: to.x - dx * 0.26, y: to.y - dy * 0.1 - far * 0.09 }, to);
}

/** How it goes round behind one of hers, to end in its back. */
function wayBehind(root: Pt, to: Pt): Way {
  const under = to.y > root.y - 40 ? -1 : 1;
  return swimway(root, { x: lerp(root.x, to.x, 0.5), y: to.y + under * 190 }, { x: to.x - 150, y: to.y + under * 70 }, to);
}

/** Points to each turn round a body. */
const ROUNDS = 26;
/** To a body and round it: over its front, under it and up behind, and over its front again. `behind`: where on the way the body is before it. */
function wayRound(root: Pt, w: Work): { readonly way: Way; readonly behind: (s: number) => boolean } {
  const { r, dx, dy } = w.round!;
  // As often as there is room for beside one another, and it ends before it.
  const turns = r > 90 ? 1.2 : 2.2;
  const by = (f: number): number => Math.PI * (0.5 + 2 * f);
  const on = (f: number): Pt => ({ x: w.into.x + (dx * f) / turns + r * 0.16 * Math.sin(by(f)), y: w.into.y + (dy * f) / turns - (r + 9) * Math.cos(by(f)) });
  const goes = wayTo(root, on(0)).pts;
  const way = wayThrough([...goes, ...Array.from({ length: Math.round(ROUNDS * turns) }, (_, i) => on((i + 1) / ROUNDS))]);
  const starts = way.pts[goes.length - 1]!.s;
  const each = (way.len - starts) / turns;
  return { way, behind: (s) => s > starts && Math.sin(by((s - starts) / each)) < 0 };
}

/** One she holds out to `to`, `v` of the way there, from where she is drawn; `over`: what of it is before her, else all of it, which goes under her. */
export function heldOut(g: G, act: Act, M: Pick<Actor, "x" | "y" | "w" | "h">, to: Pt, v: number, clock: number, over: boolean): void {
  // Up and over whoever is between them, and down on it.
  const root = armRoot(M), dx = to.x - root.x, top = Math.min(root.y, to.y) - 0.1 * Math.abs(dx);
  const pts = unrolled(swimway(root, { x: root.x + dx * 0.3, y: top }, { x: to.x - dx * 0.24, y: top }, to), v, clock * 0.16);
  const from = over ? outOf(M, pts) : 0;
  if (from >= 0) limb(g, act, pts, { up: 1, clock, side: -1, alpha: smooth(0, 0.12, v), thick: 1.2, from });
}

type Arm = { readonly pts: Pt[]; readonly alpha: number; /** How thick it is. */ readonly thick: number; /** Whether it is behind whom it holds, by its points. */ readonly behind: (i: number) => boolean };
/** Her arm as it is now: rolled up as she gathers, thrown, on whoever it is for, and drawn in again. */
function armNow(s: Scene, M: Actor, w: Work): Arm {
  const { g, u, t } = passed(s, w);
  const root = armRoot(M);
  // What it hurls it has struck as it lets go of that.
  const thrown = w.ball === null ? null : s.clock - w.at - w.gathers;
  const back = thrown ?? t;
  const v = back > 0.08 ? 1 - smooth(0.08, 0.44, back) : thrown !== null ? g ** 1.7 : u ** 1.7;
  const slack = back > 0.08 ? smooth(0.08, 0.3, back) : 0;
  const alpha = smooth(0, 0.35, g) * (1 - smooth(0.36, 0.46, back));
  const never = (): boolean => false;
  if (w.round !== null) {
    const { way, behind } = wayRound(root, w);
    const pts = unrolled(way, v, s.clock, { slack });
    const long = Math.max(way.len * lerp(0.5, 1, v), way.len * lerp(0.13, 1, v));
    return { pts, alpha, thick: 1.5, behind: (i) => v > 0.6 && slack === 0 && behind((i / (pts.length - 1)) * long) };
  }
  if (w.how === "arm") return { pts: unrolled(wayTo(root, { x: w.into.x + w.into.dx * 16, y: w.into.y + w.into.dy * 16 }), v, s.clock, { slack }), alpha, thick: 1.5, behind: never };
  const at = w.ball ?? w.into;
  return { pts: unrolled(wayBehind(root, { x: at.x - 30, y: at.y + 26 }), v, s.clock, { slack, fist: FIST }), alpha, thick: 1.9, behind: never };
}

function arm(g: G, s: Scene, act: Act, w: Work, over: boolean): void {
  const M = s.actor(FIG.hero);
  if (M === undefined) return;
  const { pts, alpha, thick, behind } = armNow(s, M, w);
  if (alpha < 0.02) return;
  // Out from under her: what of it is still behind her body is drawn behind it, and what is behind whom it holds behind that one.
  const clear = outOf(M, pts);
  const look = { up: 1, clock: s.clock, side: -1, alpha, thick } as const;
  if (!over) return limb(g, act, pts, look);
  if (clear < 0) return;
  for (let from = Math.max(0, clear - 1); from < pts.length - 1;) {
    let to = from + 1;
    while (to < pts.length - 1 && !behind(to)) to++;
    limb(g, act, pts, { ...look, from, to });
    from = to + 1;
    while (from < pts.length - 1 && behind(from)) from++;
    from = Math.max(to + 1, from - 1);
  }
}

// ---- water ---------------------------------------------------------------------------------------------------------------

/** Bubbles that run with a stream, from `s0` to `s1` of it. */
function froth(g: G, at: (s: number) => Pt & { readonly dx: number; readonly dy: number }, s0: number, s1: number, wide: number, n: number, clock: number, alpha: number, seed: number): void {
  if (s1 - s0 < 20 || alpha < 0.02) return;
  g.save();
  g.strokeStyle = C.foam;
  g.fillStyle = "rgba(255,250,232,.3)";
  g.lineWidth = 2;
  for (let i = 0; i < n; i++) {
    const v = frac(i * 0.618 + seed + clock * (1.7 + 0.5 * frac(i * 0.37)));
    const q = at(lerp(s0, s1, v));
    const off = (frac(i * 0.754 + seed) - 0.5) * wide * (0.7 + 0.7 * v) + 5 * Math.sin(clock * 9 + i * 2);
    g.globalAlpha = alpha * smooth(0, 0.12, v) * (1 - smooth(0.86, 1, v));
    g.beginPath();
    g.arc(q.x - q.dy * off, q.y + q.dx * off, 2.6 + 5.4 * frac(i * 0.291 + seed), 0, TAU);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** One hard stream out of her siphon, and what is left of it when it has struck. */
function stream(g: G, s: Scene, w: Work, L: Look): void {
  const M = s.actor(FIG.hero);
  if (M === undefined) return;
  const { u, t } = passed(s, w);
  if (u <= 0) return;
  const from = siphon(M);
  const k = force(w.blow?.n ?? 4);
  const to = { x: w.into.x + w.into.dx * 18, y: w.into.y + w.into.dy * 18 };
  const dx = to.x - from.x;
  const way = swimway(from, { x: from.x + dx * 0.35, y: from.y + (to.y - from.y) * 0.2 }, { x: to.x - dx * 0.3, y: lerp(from.y, to.y, 0.86) }, to);
  const head = way.len * u ** 1.5;
  const tail = way.len * smooth(0.02, 0.26, t);
  const wide = 26 + 40 * k;
  current(g, way, tail, head, wide * 0.42, wide, L, s.clock, { alpha: 1 - smooth(0.2, 0.3, t), pace: 420, blunt: t > -1 });
  froth(g, (at) => along(way, at), tail, head, wide * 1.5, Math.round(12 + 14 * k), s.clock, 1 - smooth(0.16, 0.3, t), w.seed);
}

/** A column up from the bed under whoever it is for. */
function column(g: G, s: Scene, w: Work, L: Look): void {
  const { g: gathers, u, t } = passed(s, w);
  const k = force(w.blow?.n ?? 3);
  const from = Math.min(s.m.food.y + 26, w.into.y + 360);
  // Whoever lies on the bed itself is under it: it comes up out of there, through it.
  const lies = w.into.y > from - 150;
  const deep = lies ? w.into.y + 30 : from;
  const to = { x: w.into.x, y: w.into.y - (lies ? 210 : 10) };
  const foot = { x: to.x - 16, y: deep };
  const wide = 34 + 60 * k;
  const way = swimway(foot, { x: foot.x + 18, y: lerp(deep, to.y, 0.35) }, { x: to.x - 20, y: lerp(deep, to.y, 0.7) }, to);
  // Where it will come up, the bed glows first.
  g.save();
  g.globalAlpha = 0.9 * smooth(0, 1, gathers) * (1 - smooth(0, 0.3, t));
  g.translate(foot.x, foot.y);
  g.scale(1, 0.3);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, wide * 1.7);
  glow.addColorStop(0, L.head);
  glow.addColorStop(1, "rgba(255,150,70,0)");
  g.fillStyle = glow;
  g.fillRect(-wide * 1.7, -wide * 1.7, wide * 3.4, wide * 3.4);
  g.restore();
  if (u <= 0) return;
  const head = way.len * u ** 1.6;
  const tail = way.len * smooth(0.04, 0.4, t);
  current(g, way, tail, head, wide * 1.1, wide * 0.8, L, s.clock, { alpha: 0.94 * (1 - smooth(0.3, 0.44, t)), pace: 460, blunt: t > -1 });
  froth(g, (at) => along(way, at), tail * 0.8, way.len * Math.max(u ** 1.2, 0.2), wide * 2, Math.round(18 + 22 * k), s.clock, 1 - smooth(0.3, 0.5, t), w.seed);
}

/** As many as are drawn each by itself: of more, these stand for all. */
const JETS = 6;
/** How long the last of them sets out after the first, of its way. */
const BEHIND = 0.34;
/**
 * What is Vented: each food glows where it lies, bursts, and goes up burning in a jet of its own, close behind the one
 * before it, and all of them into one place.
 */
function vented(g: G, s: Scene, w: Work): void {
  const { g: heats, u, t } = passed(s, w);
  const food = w.food.slice(0, JETS);
  const n = food.length;
  const fades = 1 - smooth(0.14, 0.34, t);
  const wide = (20 + 50 * force(w.blow?.n ?? 3 * w.food.length)) / Math.sqrt(n);
  const to = { x: w.into.x + w.into.dx * 14, y: w.into.y + w.into.dy * 14 };
  for (const [i, p] of food.entries()) {
    const lag = n > 1 ? (BEHIND * i) / (n - 1) : 0;
    const v = clamp((u - lag) / (1 - BEHIND));
    const high = Math.max(60, p.y - to.y);
    const fan = i - (n - 1) / 2;
    const way = swimway(p, { x: p.x + (to.x - p.x) * 0.1 + fan * 26, y: p.y - high * 0.5 - 40 }, { x: lerp(p.x, to.x, 0.6) + fan * 12, y: to.y + high * 0.1 + fan * 15 }, to);
    const head = way.len * (w.landed !== null ? 1 : v ** 1.5);
    const tail = way.len * Math.max(smooth(0.42, 1.25, v), smooth(0, 0.24, t));
    current(g, way, tail, head, wide * 0.5, wide, HOT, s.clock + i, { alpha: fades, pace: 460, blunt: t > -1 });
    froth(g, (at) => along(way, at), tail, head, wide * 1.6, Math.round(4 + 12 / n), s.clock, fades, w.seed + i * 0.3);
    if (w.landed !== null) continue;
    // The food itself, white hot, and swelling till it bursts.
    const at = v > 0 ? along(way, head) : p;
    const r = v > 0 ? 9 : 11 * (1 + 0.55 * smooth(0, 1, heats + lag) + 0.08 * Math.sin(s.clock * 60 + i));
    g.save();
    g.globalAlpha = 0.75;
    const heat = g.createRadialGradient(at.x, at.y, r * 0.5, at.x, at.y, r * 3);
    heat.addColorStop(0, HOT.head);
    heat.addColorStop(1, "rgba(255,150,70,0)");
    g.fillStyle = heat;
    g.fillRect(at.x - r * 3, at.y - r * 3, r * 6, r * 6);
    g.globalAlpha = 1;
    g.fillStyle = lerpHot(v > 0 ? 1 : smooth(0, 0.8, heats));
    g.strokeStyle = C.ink;
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(at.x, at.y, r, 0, TAU);
    g.fill();
    g.stroke();
    g.restore();
  }
}
/** Threads as a jellyfish trails them: thin, beaded, each with a wave of its own; they are drawn in again from where they clung. */
const THREADS = 3;
/** How long one is at most, in units of the water. */
const THREAD = 520;
function stung(g: G, s: Scene, w: Work): void {
  const { u, t } = passed(s, w);
  const fades = 1 - smooth(0.24, 0.45, t);
  if (fades < 0.02) return;
  const d = Math.hypot(w.into.x - w.from.x, w.into.y - w.from.y) || 1;
  const [nx, ny] = [-(w.into.y - w.from.y) / d, (w.into.x - w.from.x) / d];
  // Out of a keepsake it has the whole water to cross: the threads are no longer for it, they let go behind.
  const start = Math.max(smooth(0.12, 0.45, t), u - THREAD / d);
  g.save();
  g.lineCap = "round";
  for (let i = 0; i < THREADS; i++) {
    const side = i - (THREADS - 1) / 2;
    const end = clamp(u * (1.25 - 0.08 * i)) ** 0.8;
    const n = 40;
    const at = (k: number): Pt => {
      const wave = (20 * Math.sin(k * (7 + 1.6 * i) - s.clock * 13 + i * 1.7) * smooth(0, 0.25, k) + side * 30 * Math.sin(Math.PI * k)) * (1 - 0.35 * k);
      const spread = side * 13 * k;
      return { x: lerp(w.from.x, w.into.x, k) + nx * (wave + spread), y: lerp(w.from.y, w.into.y, k) + ny * (wave + spread) + 22 * Math.sin(Math.PI * k) };
    };
    if (end - start < 0.03) continue;
    const path = new Path2D();
    for (let j = 0; j <= n; j++) {
      const p = at(lerp(start, end, j / n));
      if (j === 0) path.moveTo(p.x, p.y);
      else path.lineTo(p.x, p.y);
    }
    g.globalAlpha = fades;
    g.strokeStyle = C.ink;
    g.lineWidth = 7.4;
    g.stroke(path);
    g.strokeStyle = i % 2 === 0 ? "#ff9fd6" : "#c9a6ff";
    g.lineWidth = 4;
    g.stroke(path);
    g.fillStyle = "#fff3fb";
    for (let k = Math.ceil(start * 14) / 14; k < end; k += 1 / 14) {
      const p = at(k);
      g.beginPath();
      g.arc(p.x, p.y, 3.6, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

/** Something small and hard, thrown: a pearl with the water it tears behind it. */
function sent(g: G, s: Scene, w: Work): void {
  const { g: goes, u, t } = passed(s, w);
  const d = Math.hypot(w.into.x - w.from.x, w.into.y - w.from.y) || 1;
  const bend = Math.min(90, d * 0.16) * (w.from.y < 40 || w.seed > 0.5 ? 1 : -1);
  const mid = { x: (w.from.x + w.into.x) / 2 - ((w.into.y - w.from.y) / d) * bend, y: (w.from.y + w.into.y) / 2 + ((w.into.x - w.from.x) / d) * bend };
  const way = wayThrough([w.from, mid, w.into]);
  const head = way.len * (w.landed !== null ? 1 : u ** 1.4);
  const tail = Math.max(0, lerp(head - 260, way.len, smooth(0, 0.16, t)));
  current(g, way, tail, head, 3, 15, SENT, s.clock, { alpha: 1 - smooth(0.06, 0.18, t), pace: 420 });
  if (w.landed !== null) return;
  const at = along(way, head);
  g.save();
  g.beginPath();
  g.arc(at.x, at.y, 9 * (u > 0 ? 1 : smooth(0, 1, goes)), 0, TAU);
  g.fillStyle = C.pearl;
  g.fill();
  g.lineWidth = 2.6;
  g.strokeStyle = C.ink;
  g.stroke();
  g.restore();
}

/** A keepsake's gift: a drop of light with small ones after it, that goes into whoever it is for and is a ring round there. */
function given(g: G, s: Scene, w: Work): void {
  const { g: goes, u } = passed(s, w);
  const d = Math.hypot(w.into.x - w.from.x, w.into.y - w.from.y) || 1;
  const bend = Math.min(120, d * 0.2) * (w.from.y > w.into.y ? -1 : 1);
  const mid = { x: (w.from.x + w.into.x) / 2 + ((w.into.y - w.from.y) / d) * bend, y: (w.from.y + w.into.y) / 2 - ((w.into.x - w.from.x) / d) * bend };
  const way = wayThrough([w.from, mid, w.into]);
  const over = w.landed === null ? 0 : clamp((s.clock - w.landed) / GIFT.fades);
  const v = w.landed !== null ? 1 : smooth(0, 1, u) * 0.55 + u ** 2 * 0.45;
  const head = way.len * v;
  const tail = lerp(Math.max(0, head - Math.min(300, way.len * 0.55)), way.len, smooth(0, 0.6, over));
  current(g, way, tail, head, 2, 13, GIFT.look, s.clock, { alpha: 1 - smooth(0.2, 0.6, over), pace: 300 });
  g.save();
  // Those that come after it, each a little off its way.
  for (let i = 1; i <= GIFT.after; i++) {
    const back = head - i * 34 * Math.min(1, d / 400);
    if (back <= tail || over > 0.5) continue;
    const p = along(way, back);
    const off = 9 * Math.sin(s.clock * 21 + i * 2.4 + w.seed * 6);
    dot(g, { x: p.x - p.dy * off, y: p.y + p.dx * off }, 6.4 - i, 1 - over * 2);
  }
  if (w.landed === null) {
    const at = along(way, head);
    const r = 11 * (u > 0 ? 1 : smooth(0, 1, goes));
    const light = g.createRadialGradient(at.x, at.y, r * 0.4, at.x, at.y, r * 3.4);
    light.addColorStop(0, "rgba(255,255,214,.95)");
    light.addColorStop(1, "rgba(226,255,120,0)");
    g.fillStyle = light;
    g.fillRect(at.x - r * 3.4, at.y - r * 3.4, r * 6.8, r * 6.8);
    dot(g, at, r, 1);
  } else if (over < 1) {
    g.globalAlpha = (1 - over) ** 1.4;
    g.beginPath();
    g.arc(w.into.x, w.into.y, 16 + 58 * late(over), 0, TAU);
    g.lineWidth = 9 * (1 - over) + 1;
    g.strokeStyle = GIFT.look.edge;
    g.stroke();
  }
  g.restore();
}
const GIFT = { fades: 0.34, after: 4, look: { tail: "rgba(255,255,226,0)", mid: "rgba(246,255,190,.55)", head: "rgba(252,255,206,.95)", edge: "#fdffd9", dart: "#ffffff", still: "rgba(255,255,226,.6)" } satisfies Look } as const;
function dot(g: G, p: Pt, r: number, alpha: number): void {
  if (alpha <= 0) return;
  g.globalAlpha = alpha;
  g.beginPath();
  g.arc(p.x, p.y, r, 0, TAU);
  g.fillStyle = "#fbffd0";
  g.fill();
  g.lineWidth = 2.4;
  g.strokeStyle = C.ink;
  g.stroke();
  g.globalAlpha = 1;
}

/** Food that will be Vented as the turn ends: the ember is in it already, and it simmers. `clock`: null where nothing moves. */
export function simmering(g: G, p: Pt & { readonly r: number; readonly i: number }, heat: number, clock: number | null): void {
  const beat = clock === null ? 0.5 : 0.5 + 0.5 * Math.sin(clock * 3.4 + p.i * 1.9);
  const r = Math.max(0.5, p.r);
  const wide = r * (2 + 0.35 * beat);
  g.save();
  const glow = g.createRadialGradient(p.x, p.y, r * 0.6, p.x, p.y, wide);
  glow.addColorStop(0, "rgba(255,176,84,.85)");
  glow.addColorStop(1, "rgba(255,150,70,0)");
  g.globalAlpha = heat * (0.6 + 0.4 * beat);
  g.fillStyle = glow;
  g.fillRect(p.x - wide, p.y - wide, wide * 2, wide * 2);
  g.globalAlpha = 1;
  g.beginPath();
  g.ellipse(p.x, p.y, r, r * 0.92, 0, 0, TAU);
  const core = g.createRadialGradient(p.x, p.y + r * 0.25, 0, p.x, p.y, r);
  core.addColorStop(0, `rgba(255,${Math.round(150 + 40 * beat)},84,${(0.95 * heat).toFixed(2)})`);
  core.addColorStop(1, `rgba(255,226,160,${heat.toFixed(2)})`);
  g.fillStyle = C.pearl;
  g.fill();
  g.fillStyle = core;
  g.fill();
  g.strokeStyle = C.ink;
  g.lineWidth = 2.2;
  g.stroke();
  // Small bubbles come off it, one after another.
  if (clock !== null) for (let i = 0; i < 2; i++) {
    const t = (clock * 0.75 + p.i * 0.37 + i / 2) % 1;
    g.globalAlpha = heat * Math.sin(Math.PI * t) * 0.9;
    g.beginPath();
    g.arc(p.x + 4 * Math.sin(p.i * 2.3 + i * 2 + t * 5), p.y - r - 30 * t, 1.6 + 1.8 * t, 0, TAU);
    g.strokeStyle = C.foam;
    g.lineWidth = 1.8;
    g.stroke();
  }
  g.restore();
}
/** From food to food that burns. */
const lerpHot = (k: number): string => `rgb(255 ${Math.round(lerp(244, 214, k))} ${Math.round(lerp(214, 132, k))})`;

// ---- over and under the animals ------------------------------------------------------------------------------------------

export function paintWorksUnder(g: G, s: Scene, act: Act): void {
  for (const w of s.works.all) {
    if (ARMS.includes(w.how)) arm(g, s, act, w, false);
    else if (w.how === "boils") column(g, s, w, HOT);
    else if (w.how === "quake") column(g, s, w, TORN);
  }
}

export function paintWorksOver(g: G, s: Scene, act: Act): void {
  for (const w of s.works.all) {
    if (ARMS.includes(w.how)) arm(g, s, act, w, true);
    else if (w.how === "jet") stream(g, s, w, HOT);
    else if (w.how === "vents") vented(g, s, w);
    else if (w.how === "sends") sent(g, s, w);
    else if (w.how === "stings") stung(g, s, w);
    else if (w.how === "gives") given(g, s, w);
    else if (w.how === "ink") {
      stream(g, s, w, INKY);
      const { t } = passed(s, w);
      if (w.landed !== null) inkCloud(g, w.into.x + 20 * t, w.into.y - 26 * Math.max(0, t), (52 + 110 * force(w.blow?.n ?? 4)) * late(clamp((s.clock - w.landed) / 0.3)), s.clock, 1 - smooth(0.4, 0.9, t), w.id);
    }
  }
}

// ---- something small ------------------------------------------------------------------------------------------------------

const BITER = "bristlemouth";
/** How long it hangs there, and is gone after that. */
const HANGS = 0.46;

/** The small fish out of the card (its picture, skin/scenes/hers.ts `nip`): it draws back, darts, hangs on by its teeth under whoever it bit, and lets go. */
function biter(s: Scene, w: Work): Figure {
  const { g, u, t } = passed(s, w);
  const { into: q, from } = w;
  const way = Math.atan2(q.dy, q.dx);
  const start = run(s, q, from);
  // It hangs under whoever it bit, or, there being no room there, stands on its head over it.
  const side = low(s, q) ? 1 : -1;
  const v = u ** 1.8;
  const b = clamp((t - HANGS) / 0.52);
  const hang = smooth(0, 0.12, t);
  const shake = t > 0 && b === 0 ? 0.42 * Math.sin(t * 42) * (1 - (0.7 * t) / HANGS) : 0;
  const rot = b > 0 ? side * lerp(1.25, -0.5, smooth(0, 0.3, b)) * (b > 0.14 ? -1 : 1) : lerp(way, side * 1.25, hang) + shake;
  const nose = b > 0 ? { x: q.x - 620 * b ** 1.5, y: q.y - side * (40 * b + 200 * b * b) } : { x: lerp(lerp(from.x, start.x, late(g)), q.x + q.dx * 10, v), y: lerp(lerp(from.y, start.y, late(g)), q.y + q.dy * 10, v) };
  const h = sizeOf(BITER, "fish").h * lerp(0.3, 1, late(g)) * (1 - 0.35 * b) * (1 - smooth(0.82, 1, b));
  const f = 1 - 2 * smooth(0, 0.28, b);
  const at = s.fore(BITER).at;
  // Its jaws are round what it bites.
  const [ox, oy] = [-at.x * h * f * 0.78, at.y * h];
  return {
    id: `works:${w.id}`,
    art: BITER,
    x: nose.x - (ox * Math.cos(rot) - oy * Math.sin(rot)),
    y: nose.y - (ox * Math.sin(rot) + oy * Math.cos(rot)),
    h, rot, f, roll: 0, light: 1, pale: 0,
    motion: { t: s.clock * 2.2, breath: Math.sin(s.clock * 16), strike: w.landed === null ? 0 : 0.74 - 0.5 * smooth(0, 0.3, b), coil: w.landed === null ? smooth(0, 1, u) : 0, recoil: 0, sink: 0, leave: 0, held: 0 },
  };
}

/** The animals a card sends for a moment, over everyone who lives there. */
export const worksFigures = (s: Scene): readonly Figure[] => s.works.all.flatMap((w) => (w.how === "bites" ? [biter(s, w)] : []));
