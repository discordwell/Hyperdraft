// How a blow is seen to come, to land and to be felt (the owner, 2026-12-23: "A blow has a wind-up, a contact and a
// consequence, in picture and in sound"). The way that was shown is the way it comes: whoever strikes draws back, goes down
// it and takes it with him as he goes, and is there on the beat that takes the health (beats.tsx). There the water holds
// its breath for an instant, then whoever was hit is thrown the way the blow went, by how hard it was. State and motion
// only, as in scene.ts; how it looks is skin-blows.ts's.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { GOES, force, holdOf } from "../blow.ts";
import { FIG } from "../shape.tsx";
import type { Pt, Step } from "./measure.ts";
import { TAU, along, clamp, lerp, reachX, smooth } from "./measure.ts";
import type { Actor, LaneNow, Moving, Scene } from "./scene.ts";
import { follow } from "./scene.ts";
import { late } from "./skin-paint.ts";
import { animal } from "./stand.ts";

/** A place, and which way is on from there. */
type Heading = Pt & Pick<Step, "dx" | "dy">;
/** A blow where it has landed: which way it went, how hard, and how long the water stood still for it. */
export type Contact = Pt & { readonly at: number; readonly dx: number; readonly dy: number; readonly k: number; readonly hold: number; readonly hers: boolean; readonly seed: number };
/** What it leaves on a body for a while: where, in the body's own widths and heights, how it lies there, and what made it. */
export type Mark = Pt & { readonly rot: number; readonly at: number; readonly k: number; readonly by: Strikes };
/** How a body strikes: it goes down its way itself, mouth first; it throws an arm or a thread down it; it goes down it and brings its tail over; or it has a way of its own, drawn elsewhere (a flock's bird, Holdfast's arms). */
export type Strikes = "darts" | "throws" | "sweeps" | "own";
/** What one throws, and how far down the way the end of it is. */
export type Limb = { readonly who: FigureId; readonly l: LaneNow; tip: number };

export type BlowsNow = {
  contacts: Contact[];
  readonly marks: Map<FigureId, Mark[]>;
  limb: Limb | null;
  /** The water stands still till then. */
  still: number;
  /** How far the whole picture gives to a blow. */
  readonly give: Moving & { x: number; y: number };
  /** Who strikes now, and has struck before in this row: it does not go home between two. */
  row: FigureId | null;
  /** The blow that is about to land goes on past whoever it meets, and is there so long after it has landed. */
  on: { readonly to: FigureId; readonly secs: number } | null;
  /** The strike that draws back or comes now. A press hurries the telling and not the water: what it has overtaken is let go. */
  stroke: object | null;
};
export const newBlows = (): BlowsNow => ({ contacts: [], marks: new Map(), limb: null, still: 0, give: { v: {}, x: 0, y: 0 }, row: null, on: null, stroke: null });

/** Whoever is not named here darts: most of them are a mouth with a tail behind it. */
const STRIKES: Readonly<Record<string, Strikes>> = {
  jelly: "throws", siphonophore: "throws", phantom_jelly: "throws", bigfin: "throws", pack_leader: "throws", biggest: "throws", kit_deserter: "throws", kit_deserter_late: "throws", carmine: "throws", brisinga: "throws",
  thresher: "sweeps",
  gannets: "own", holdfast: "own",
};
export const strikesOf = (art: string): Strikes => STRIKES[animal(art)] ?? "darts";

/** How long a contact, and a mark, are seen. */
const SEEN = 0.7;
export const MARKED = 2.4;
/** Faster and faster, so that it is at its fastest as it lands. */
const FASTER = (t: number): number => t ** 1.8;
/** How far one that strikes again draws back from what it struck. */
const AGAIN = 400;

/** The turn of a body that goes the way a step does, facing left. */
const turnOf = (q: Pick<Step, "dx" | "dy">): number => Math.atan2(-q.dy, -q.dx);
type Stand = Pt & { readonly rot: number };
/** Where a body's middle is while the point `at` of it (from its middle, facing left, in its own heights) is at `p`, turned by `rot`. */
function bodyAt(a: Actor, at: Pt, p: Pt, rot: number): Stand {
  const [x, y] = [at.x * a.h * (a.goal.f < 0 ? 1 : -1), at.y * a.h];
  return { x: p.x - (x * Math.cos(rot) - y * Math.sin(rot)), y: p.y - (x * Math.sin(rot) + y * Math.cos(rot)), rot };
}
const between = (p: Stand, q: Stand, t: number): Stand => ({ x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), rot: lerp(p.rot, q.rot, t) });

/** Where on its way a strike meets `a`: at its front, or for Maren at the end of it. */
const meets = (l: LaneNow, a: Actor): number => (a.id === FIG.hero ? l.way.way.len : clamp(reachX(l.way.way, a.x + a.w * 0.46), 40, l.way.way.len));

/** The strike is so far down its way, and what lay there goes with it. */
function runs(s: Scene, l: LaneNow, limb: Limb | null, from: number, to: number, secs: number): void {
  const [t0, stroke] = [s.clock, s.blows.stroke];
  const tick = (): void => {
    if (s.blows.stroke !== stroke) return;
    const u = clamp((s.clock - t0) / Math.max(0.01, secs));
    l.came = Math.max(1, lerp(from, to, FASTER(u)));
    l.surge = l.came;
    if (limb !== null) limb.tip = l.came;
    if (u < 1) s.after(0.012, tick);
  };
  tick();
}

/** `a` draws back, and goes down its way so that it lands in `secs`. How long it draws back is what comes back. */
export function windsUp(s: Scene, a: Actor, l: LaneNow | undefined, secs: number): number {
  const again = s.blows.row === a.id;
  const stroke = {};
  Object.assign(s.blows, { row: a.id, stroke });
  if (s.calm || secs <= 0) {
    if (l !== undefined) l.came = Math.max(1, l.stop);
    return 0;
  }
  const go = secs * (again ? GOES.next : GOES.first);
  const back = secs - go;
  const does = l === undefined ? "own" : strikesOf(a.art);
  const from = again && does === "darts" ? Math.max(0, clamp(l!.stop, 60, l!.way.way.len) - AGAIN) : 0;
  a.play = { coil: 1, strike: 0 };
  if (from > 0) {
    const q = along(l!.way.way, from);
    s.glide(a, bodyAt(a, s.fore(a.art).at, { x: q.x - q.dx * 50, y: q.y - q.dy * 50 }, turnOf(q) + 0.1), back * 0.9, late);
    // What lies there draws together before it.
    runs(s, l!, null, 0, from, back);
  } else {
    // One that rears up as it strikes goes down for it first, or its head would leave the water.
    const high = does === "darts" ? 24 - s.fore(a.art).at.y * a.h : 0;
    s.glide(a, { x: a.goal.x + 24, y: Math.max(a.goal.y - 5, high), rot: a.goal.rot + 0.12 }, back * 0.9, late);
  }
  s.after(back, () => {
    if (s.blows.stroke !== stroke) return;
    a.play = { strike: 1, coil: 0 };
    a.strike = Math.max(a.strike, 0.5);
    if (l === undefined || does === "own" || does === "throws") {
      s.glide(a, { x: a.goal.x - (does === "own" ? 44 : 84), y: a.goal.y + 16, rot: -0.06 }, go * 0.9, late);
      if (l === undefined) return;
      if (does === "throws") s.blows.limb = { who: a.id, l, tip: 0 };
      return runs(s, l, s.blows.limb, 0, clamp(l.stop, 60, l.way.way.len), go);
    }
    goes(s, a, l, from, clamp(l.stop, 60, l.way.way.len), go);
  });
  return back;
}

/** Its body goes from `from` to `to` of its way in `secs`, from wherever it is now. */
function goes(s: Scene, a: Actor, l: LaneNow, from: number, to: number, secs: number): void {
  const { way, lane } = l.way;
  const { at, tail } = s.fore(a.art);
  const here: Stand = { x: a.x, y: a.y, rot: a.rot };
  // One that leaves Maren alone turns off to whom it bites.
  const prey = lane.bites === null || l.guarded ? undefined : s.actor(FIG.follower(lane.bites));
  const bite = prey === undefined ? null : { x: prey.x + prey.w * 0.3, y: prey.y };
  const last = along(way, to);
  const over = turnOf(last) - TAU * 0.44;
  const by = (e: number): Stand => {
    const q = along(way, lerp(from, to, e));
    let p: Stand = bodyAt(a, at, bite === null ? q : { x: lerp(q.x, bite.x, smooth(0.5, 1, e)), y: lerp(q.y, bite.y, smooth(0.5, 1, e)) }, turnOf(q));
    // It goes in head down, and its tail comes over it.
    if (strikesOf(a.art) === "sweeps") p = between(p, bodyAt(a, tail, last, over), smooth(0.3, 1, e));
    return between(here, p, smooth(0, 0.3, e));
  };
  runs(s, l, null, from, to, secs);
  s.course(a, by, secs, FASTER);
  // It stays there until it is told to do something else.
  a.play = { ...a.play, ...by(1) };
}

/** `n` of `by`'s blow lands on `a`, and is felt for `secs`: at the end of the way it came down, or `where` it says, where it came down none. */
export function lands(s: Scene, a: Actor, by: Actor | undefined, where: LaneNow | Heading | undefined, n: number, secs: number, /** What it leaves on a body, where nobody's body struck it. */ leaves: Strikes | null = "darts"): void {
  const l = where !== undefined && "way" in where ? where : undefined;
  const now = s.blows;
  const hers = a.side === "hers";
  const her = a.id === FIG.hero;
  // One of hers is struck as hard as the strike comes, however little of it that one can take.
  const k = force(her ? n : Math.max(n, l?.way.lane.amount ?? 0));
  const on = now.on;
  now.on = null;
  const reached = l === undefined ? null : meets(l, a);
  const q: Heading = where !== undefined && !("way" in where) ? where : reached === null ? { x: a.x + a.w * 0.4, y: a.y, dx: hers ? -1 : 1, dy: 0 } : along(l!.way.way, reached);
  const p = { x: q.x + q.dx * 12, y: q.y + q.dy * 12 };
  const does = by === undefined ? leaves : strikesOf(by.art);
  // What the blow before it took makes room for it.
  if (n > 0) for (const d of s.drops) if (d.hard !== undefined && Math.abs(d.x - p.x) < 90 && Math.abs(d.y - p.y) < 46) d.y -= 40;
  if (n > 0) s.drops.push({ x: p.x + 10, y: p.y - 22, s: `−${n}`, good: !hers, age: 0, hard: k });
  if (l !== undefined && on === null) Object.assign(l, { done: true, surge: -1, came: 0 });
  const stroke = (now.stroke = {});
  if (s.calm || secs <= 0) return;
  // Hurried, it is there all the same.
  if (by?.tween?.by !== undefined) Object.assign(by, by.tween.by(1), { tween: null });
  // The last of the time is for its way on.
  const felt = secs - (on?.secs ?? 0);
  const hold = felt * holdOf(n);
  now.contacts.push({ ...p, dx: q.dx, dy: q.dy, at: s.clock, k, hold, hers, seed: s.dice() });
  now.still = s.clock + hold;
  a.flash = 1;
  a.play = { ...(a.play ?? {}), hit: 1 };
  a.hit = Math.max(a.hit, 0.5);
  a.tween = null;
  if (n > 0 && does !== null) marked(s, a, p, q, k, does);
  const shove = (120 + 420 * k) * (her ? 1 : 0.6);
  Object.assign(now.give.v, { x: q.dx * shove, y: q.dy * shove + 60 * k });
  s.after(hold, () => {
    a.play = { ...(a.gone ? a.play : null), hit: 1, rot: a.goal.rot + Math.sign(q.dx) * (0.05 + 0.2 * k) };
    a.v["x"] = q.dx * (240 + 1080 * k);
    a.v["y"] = q.dy * (240 + 700 * k);
    a.shake = 0.5 + 0.6 * k;
    s.after(0.1 + 0.14 * k, () => (a.play = a.gone ? a.play : null));
    s.spray(p, q, k, hers);
    if (by === undefined || by.gone || now.stroke !== stroke) return;
    const rest = Math.max(0.02, felt - hold);
    const next = on === null || l === undefined ? undefined : s.actor(on.to);
    if (next !== undefined) {
      // Through: it goes on past whoever stood in its way, to whoever is next there.
      return s.after(rest, () => {
        if (now.stroke !== stroke) return;
        if (does === "darts" || does === "sweeps") return goes(s, by, l!, reached!, meets(l!, next), on!.secs);
        runs(s, l!, now.limb, reached!, meets(l!, next), on!.secs);
      });
    }
    // It tears itself off, and draws back.
    if (does === "throws" || does === "own") {
      if (now.limb !== null) draws(s, now.limb);
      by.play = { strike: 0.2, coil: 0 };
      return;
    }
    const to = { x: by.x - q.dx * (90 + 60 * k), y: by.y - q.dy * 90 - 14, rot: turnOf(q) + 0.06 };
    by.play = { strike: 0.25, coil: 0, ...to };
    s.glide(by, to, rest * 1.1, late);
  });
}

/** What was thrown comes back to whoever threw it. */
function draws(s: Scene, limb: Limb): void {
  const [t0, from] = [s.clock, limb.tip];
  const tick = (): void => {
    if (s.blows.limb !== limb) return;
    const u = clamp((s.clock - t0) / 0.2);
    limb.tip = from * (1 - u * u * (3 - 2 * u));
    if (u < 1) s.after(0.012, tick);
    else s.blows.limb = null;
  };
  tick();
}

/** A blow leaves its mark, on whoever it was, where it went in. */
function marked(s: Scene, a: Actor, p: Pt, q: Pick<Step, "dx" | "dy">, k: number, by: Strikes): void {
  const into = a.id === FIG.hero ? 0.2 : 0.16;
  const [x, y] = [p.x + q.dx * a.w * into - a.x, p.y + q.dy * a.w * into - a.y];
  const [c, i] = [Math.cos(-a.rot), Math.sin(-a.rot)];
  const all = s.blows.marks.get(a.id) ?? [];
  s.blows.marks.set(a.id, [...all.slice(-5), { x: clamp((x * c - y * i) / a.w, -0.4, 0.4) * a.f, y: clamp((x * i + y * c) / a.h, -0.36, 0.36), rot: Math.atan2(q.dy, q.dx), at: s.clock, k, by }]);
}

export function stepBlows(s: Scene, dt: number): void {
  const now = s.blows;
  if (s.clock >= now.still) for (const a of s.actors.values()) if (a.flash > 0) follow(a, "flash", 0, 26, dt);
  follow(now.give, "x", 0, 30, dt, 0.42);
  follow(now.give, "y", 0, 30, dt, 0.42);
  now.contacts = now.contacts.filter((c) => s.clock < c.at + c.hold + SEEN);
  for (const [id, all] of now.marks) {
    const left = all.filter((q) => s.clock < q.at + MARKED);
    if (left.length === 0) now.marks.delete(id);
    else if (left.length < all.length) now.marks.set(id, left);
  }
}

/** The water is quiet again. */
export function stillBlows(s: Scene): void {
  const now = s.blows;
  now.contacts = [];
  now.marks.clear();
  Object.assign(now, { limb: null, still: 0, row: null, on: null, stroke: null });
  Object.assign(now.give, { v: {}, x: 0, y: 0 });
}
