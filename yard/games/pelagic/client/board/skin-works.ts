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
import type { Pt } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth, swimway } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import { sizeOf } from "./size.ts";
import type { G, Look } from "./skin-paint.ts";
import { current, inkCloud, late } from "./skin-paint.ts";
import type { Work } from "./works.ts";
import { armRoot, low, passed, run, siphon } from "./works.ts";

/** Water hot enough to hurt, the bed's own silt as it is torn up, and her ink. */
const HOT: Look = { tail: "rgba(255,232,190,.5)", mid: "rgba(255,176,98,.92)", head: "rgba(244,104,52,.96)", edge: "#fff6dc", dart: "#fffbe0", still: "rgba(255,246,220,.6)" };
const TORN: Look = { tail: "rgba(58,40,52,.95)", mid: "rgba(112,78,74,.95)", head: "rgba(196,140,98,.95)", edge: "#f6e3bd", dart: "#ffe9c4", still: "rgba(246,227,189,.6)" };
const INKY: Look = { tail: "rgba(62,34,82,.55)", mid: "rgba(46,24,62,.94)", head: "rgba(26,12,38,.97)", edge: "#cbb2f3", dart: "#b89ae0", still: "rgba(203,178,243,.5)" };

const frac = (x: number): number => x - Math.floor(x);

// ---- her own arm ---------------------------------------------------------------------------------------------------------

/** Points along an arm. */
const N = 54;
/**
 * Her arm from its root toward `to`, `v` of the way there: what of it has unrolled lies along the way, and the rest is
 * still rolled up at the end of that, so that the roll runs out along it and its end is thrown at what it reaches for.
 */
export function unrolled(root: Pt, to: Pt, v: number, clock: number, slack = 0): Pt[] {
  const dx = to.x - root.x;
  const dy = to.y - root.y;
  const far = Math.hypot(dx, dy) || 1;
  const way = swimway(root, { x: root.x + dx * 0.3 + 10, y: root.y + dy * 0.12 - far * 0.13 }, { x: to.x - dx * 0.26, y: to.y - dy * 0.1 - far * 0.09 }, to);
  // It is as long as it must be: short and thick rolled up, and drawn out as it goes.
  const long = way.len * lerp(0.5, 1, v);
  const out = way.len * lerp(0.13, 1, v);
  const rest = Math.max(0, long - out);
  const turn = 6.6 * clamp(rest / (0.36 * way.len)) ** 0.7;
  const pts: Pt[] = [];
  let at = along(way, out);
  let [x, y, heading] = [at.x, at.y, Math.atan2(at.dy, at.dx)];
  const step = long / N;
  for (let i = 0; i <= N; i++) {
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

/** Her arm as it is now: rolled up as she gathers, thrown, on whoever it struck, and drawn in again. */
function armNow(s: Scene, M: Actor, w: Work): { readonly pts: Pt[]; readonly alpha: number } {
  const { g, u, t } = passed(s, w);
  const root = armRoot(M);
  const v = t > 0.08 ? 1 - smooth(0.08, 0.44, t) : u ** 1.7;
  return { pts: unrolled(root, { x: w.into.x + w.into.dx * 16, y: w.into.y + w.into.dy * 16 }, v, s.clock, t > 0.08 ? smooth(0.08, 0.3, t) : 0), alpha: smooth(0, 0.35, g) * (1 - smooth(0.36, 0.46, t)) };
}

function arm(g: G, s: Scene, act: Act, w: Work, over: boolean): void {
  const M = s.actor(FIG.hero);
  if (M === undefined) return;
  const { pts, alpha } = armNow(s, M, w);
  if (alpha < 0.02) return;
  // Out from under her: what of it is still behind her body is drawn behind it.
  const clear = pts.findIndex((q) => ((q.x - M.x) / (M.w * 0.42)) ** 2 + ((q.y - M.y) / (M.h * 0.42)) ** 2 > 1);
  const from = over ? Math.max(0, clear - 1) : 0;
  if (over && clear < 0) return;
  limb(g, act, pts, { up: 1, clock: s.clock, side: -1, alpha, from, thick: 1.5 });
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
  const k = force(w.n ?? 4);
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
  const k = force(w.n ?? 3);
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

// ---- over and under the animals ------------------------------------------------------------------------------------------

export function paintWorksUnder(g: G, s: Scene, act: Act): void {
  for (const w of s.works.all) {
    if (w.how === "arm") arm(g, s, act, w, false);
    else if (w.how === "boils") column(g, s, w, HOT);
    else if (w.how === "quake") column(g, s, w, TORN);
  }
}

export function paintWorksOver(g: G, s: Scene, act: Act): void {
  for (const w of s.works.all) {
    if (w.how === "arm") arm(g, s, act, w, true);
    else if (w.how === "jet") stream(g, s, w, HOT);
    else if (w.how === "ink") {
      stream(g, s, w, INKY);
      const { t } = passed(s, w);
      if (w.landed !== null) inkCloud(g, w.into.x + 20 * t, w.into.y - 26 * Math.max(0, t), (52 + 110 * force(w.n ?? 4)) * late(clamp((s.clock - w.landed) / 0.3)), s.clock, 1 - smooth(0.4, 0.9, t), w.id);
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
