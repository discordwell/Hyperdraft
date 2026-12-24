// How a blow is seen to come, to land and to be felt (the owner, 2026-12-23: "A blow has a wind-up, a contact and a
// consequence, in picture and in sound"). The way that was shown is the way it comes: whoever strikes draws back, goes down
// it and takes it with him as he goes, and is there on the beat that takes the health (beats.tsx). There the water holds
// its breath for an instant, then whoever was hit is thrown the way the blow went, by how hard it was. State and motion
// only, as in scene.ts; how it looks is skin-blows.ts's.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Heft } from "../blow.ts";
import { GOES, PUSHES, RUSHES, feltMs, force, holdMs, seen, throughMs } from "../blow.ts";
import { FIG } from "../shape.tsx";
import type { Pt, Step, Way } from "./measure.ts";
import { SHUT, TAU, along, clamp, lerp, reachX, smooth } from "./measure.ts";
import type { Out } from "./limbs.ts";
import type { Actor, LaneNow, Moving, Scene } from "./scene.ts";
import { follow } from "./scene.ts";
import type { Dot, Figure, Slice, Spot } from "./cast.ts";
import { wideOf } from "./numbers.ts";
import { markOf } from "./skin-blows.ts";
import { late } from "./skin-paint.ts";
import { animal, roundHer } from "./stand.ts";

/** A place, and which way is on from there. */
type Heading = Pt & Pick<Step, "dx" | "dy">;
/** A blow where it has landed: which way it went, how hard, and how long the water stood still for it. */
export type Contact = Pt & { readonly who: FigureId; readonly at: number; readonly dx: number; readonly dy: number; readonly k: number; readonly hold: number; readonly hers: boolean; readonly seed: number; /** It went no further: whoever it met stands. */ readonly held?: true };
/** What it leaves on a body for a while: where, what it looks like, and for how long. */
export type Mark = { readonly on: Spot; readonly at: number; readonly secs: number; readonly look: readonly Dot[] };
/** How a body strikes: it goes down its way itself, mouth first; it throws an arm or a thread down it; it goes down it and brings its tail over; one of a school goes, and the rest stay; or it has a way of its own, drawn elsewhere (a flock's bird, Holdfast's arms). */
export type Strikes = "darts" | "throws" | "sweeps" | "sends" | "own";
/** What one throws or sends, and how far down the way the end of it is; `sent`: it is one of them, and no arm; `back`: it is on its way home; `sway` and `sag`: limbs.ts `Out`. */
export type Limb = { readonly who: FigureId; readonly l: LaneNow; readonly sent: boolean; tip: number; back: boolean; sway: number; sag: number };

export type BlowsNow = {
  contacts: Contact[];
  readonly marks: Map<FigureId, Mark[]>;
  limb: Limb | null;
  /** The water stands still till then. */
  still: number;
  /** How far the whole picture gives to a blow, as it lands: a knock, over at once. */
  readonly give: Moving & { x: number; y: number };
  /** How far all of the water is pushed by a heavy one, once it is let go: out, and back. */
  readonly push: Moving & { x: number; y: number };
  /** Who strikes now, and has struck before in this row: it does not go home between two. */
  row: FigureId | null;
  /** Whom the blow that is about to land goes on to, past whoever it meets, and what that one still does before it gets there, in ms at Normal. */
  on: { readonly id: FigureId; readonly after: number } | null;
  /** Who is on its way so: nothing it meets there throws it back. */
  past: FigureId | null;
  /** What each that strikes is at now. A press hurries the telling and not the water: what it has overtaken is let go. */
  readonly strokes: Map<FigureId, object>;
};
export const newBlows = (): BlowsNow => ({ contacts: [], marks: new Map(), limb: null, still: 0, give: { v: {}, x: 0, y: 0 }, push: { v: {}, x: 0, y: 0 }, row: null, on: null, past: null, strokes: new Map() });
/** How far the picture is from where it stands, in px. */
export const givenBy = ({ give, push }: Pick<BlowsNow, "give" | "push">): Pt => ({ x: give.x + push.x, y: give.y + push.y });
/** `id` begins on something new: whether it is still at that. */
const begins = (s: Scene, id: FigureId): (() => boolean) => {
  const it = {};
  s.blows.strokes.set(id, it);
  return () => s.blows.strokes.get(id) === it;
};

/** Whoever is not named here darts: most of them are a mouth with a tail behind it. */
const STRIKES: Readonly<Record<string, Strikes>> = {
  jelly: "throws", siphonophore: "throws", phantom_jelly: "throws", bigfin: "throws", pack_leader: "throws", biggest: "throws", kit_deserter: "throws", kit_deserter_late: "throws", carmine: "throws", brisinga: "throws", flasher: "throws", war_sting: "throws",
  thresher: "sweeps",
  barracudinas: "sends",
  gannets: "own", holdfast: "own",
};
/** Who strikes with something that leaves it and comes back, and stays where it is itself. */
const reaches = (does: Strikes | null): boolean => does === "throws" || does === "sends";
/** What has legs or claws and no teeth: what it leaves is a weal too. */
const CLAWS: readonly string[] = ["long_legs", "mop_crab", "carrier_crab", "pram_bug", "giant_isopod"];
export const strikesOf = (art: string): Strikes => STRIKES[animal(art)] ?? "darts";

/** How long a contact, and a mark, are seen. */
const SEEN = 0.7;
const MARKED = { hers: 2.4, theirs: 1.1 } as const;
/** What one that goes on past a guard takes to be at the next, in ms at Normal: it is held up while the guard answers and sinks, and then goes. */
const PAST = 260;
/** Faster and faster, so that it is at its fastest as it lands. */
const FASTER = (t: number): number => t ** 1.8;
/** How far one that strikes again draws back from what it struck. */
const AGAIN = 400;

/** The turn of a body that goes the way a step does, facing the way its side does. */
export const turnOf = (q: Pick<Step, "dx" | "dy">, hers = false): number => (hers ? Math.atan2(q.dy, q.dx) : Math.atan2(-q.dy, -q.dx));
type Stand = Pt & { readonly rot: number };
/** Where a body's middle is while the point `at` of it (from its middle, facing left, in its own heights) is at `p`, turned by `rot`. */
export function bodyAt(a: Pick<Actor, "h" | "side">, at: Pt, p: Pt, rot: number): Stand {
  const [x, y] = [at.x * a.h * (a.side === "hers" ? -1 : 1), at.y * a.h];
  return { x: p.x - (x * Math.cos(rot) - y * Math.sin(rot)), y: p.y - (x * Math.sin(rot) + y * Math.cos(rot)), rot };
}
/** Where a body is as it is drawn now, a share `u` of it behind its front: one that lies under the foot of the water, or rears, is not where its place is. */
export const bodyOf = (s: Scene, a: Actor, u: number): Slice => s.slice(a.id, u) ?? { x: a.x + a.f * a.w * (0.5 - u), y: a.y, foot: a.y + a.h * 0.26 };
export const frontOf = (s: Scene, a: Actor): Pt => bodyOf(s, a, 0.08);
/** The place on a body that `p` is now, which goes with that part of it. `from`: which way what finds it comes. */
export function holdOf(s: Scene, a: Actor, p: Pt, from: Pick<Step, "dx" | "dy">): () => Pt {
  const off = { x: p.x - a.x, y: p.y - a.y };
  return s.spot(a.id, { ...p, ...from }, 12, []) ?? (() => ({ x: a.x + off.x, y: a.y + off.y }));
}
const between = (p: Stand, q: Stand, t: number): Stand => ({ x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), rot: lerp(p.rot, q.rot, t) });

/** Where on its way a strike meets `a`: at its front, or for Maren at the end of it. */
const meets = (l: LaneNow, a: Actor): number => (a.id === FIG.hero ? l.way.way.len : clamp(reachX(l.way.way, a.x + a.w * 0.46), 40, l.way.way.len));

/** The way of one that leaves Maren alone, to whom it bites. */
function bitten(s: Scene, l: LaneNow): Way | null {
  const { bites } = l.way.lane;
  const prey = bites === null || l.guarded ? undefined : s.actor(FIG.follower(bites));
  return prey === undefined ? null : roundHer(l.way, l.stop, prey, s.m);
}

/** The strike is so far down its way, and what lay there goes with it. */
function runs(s: Scene, l: LaneNow, limb: Limb | null, from: number, to: number, secs: number, on: () => boolean): void {
  const t0 = s.clock;
  const tick = (): void => {
    if (!on()) return;
    const u = clamp((s.clock - t0) / Math.max(0.01, secs));
    l.came = Math.max(1, lerp(from, to, FASTER(u)));
    l.surge = l.came;
    // It whips on its way, and is taut as it lands.
    if (limb !== null) Object.assign(limb, { tip: l.came, sway: Math.max(limb.sway * 0.8, 1 - u ** 3), sag: 0 });
    if (limb !== null && u >= 1) limb.sway = 0;
    if (u < 1) s.after(0.012, tick);
  };
  tick();
}

/** `a` draws back, and goes down its way so that it lands in `secs`. How long it draws back is what comes back. */
export function windsUp(s: Scene, a: Actor, l: LaneNow | undefined, secs: number): number {
  const again = s.blows.row === a.id;
  s.blows.row = a.id;
  const on = begins(s, a.id);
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
    runs(s, l!, null, 0, from, back, on);
  } else {
    // One that rears up as it strikes goes down for it first, or its head would leave the water.
    const high = does === "darts" ? 24 - s.fore(a.art).at.y * a.h : 0;
    s.glide(a, { x: a.goal.x + 24, y: Math.max(a.goal.y - 5, high), rot: a.goal.rot + 0.12 }, back * 0.9, late);
  }
  s.after(back, () => {
    if (!on()) return;
    a.play = { strike: does === "sends" ? 0 : 1, coil: 0 };
    if (does !== "sends") a.strike = Math.max(a.strike, 0.5);
    if (l === undefined || does === "own" || reaches(does)) {
      if (does !== "sends") s.glide(a, { x: a.goal.x - (does === "own" ? 44 : 84), y: a.goal.y + 16, rot: -0.06 }, go * 0.9, late);
      if (l === undefined) return;
      if (reaches(does)) s.blows.limb = { who: a.id, l, sent: does === "sends", tip: 0, back: false, sway: 0, sag: 0 };
      return runs(s, l, s.blows.limb, 0, clamp(l.stop, 60, l.way.way.len), go, on);
    }
    goes(s, a, l, from, clamp(l.stop, 60, l.way.way.len), go, on);
  });
  return back;
}

/** Its body goes from `from` to `to` of its way in `secs`, from wherever it is now. */
function goes(s: Scene, a: Actor, l: LaneNow, from: number, to: number, secs: number, on: () => boolean): void {
  const round = bitten(s, l);
  const way = round ?? l.way.way;
  if (round !== null) to = round.len;
  const { at, tail } = s.fore(a.art);
  const here: Stand = { x: a.x, y: a.y, rot: a.rot };
  const last = along(way, to);
  const over = turnOf(last) - TAU * 0.44;
  const by = (e: number): Stand => {
    const q = along(way, lerp(from, to, e));
    let p: Stand = bodyAt(a, at, q, turnOf(q));
    // It goes in head down, and its tail comes over it.
    if (strikesOf(a.art) === "sweeps") p = between(p, bodyAt(a, tail, last, over), smooth(0.3, 1, e));
    return between(here, p, smooth(0, 0.3, e));
  };
  runs(s, l, null, from, to, secs, on);
  s.course(a, by, secs, FASTER);
  // It stays there until it is told to do something else.
  a.play = { ...a.play, ...by(1) };
}

/** One of hers draws back and goes, down the way its strike was shown to take, so that it lands in `secs`. `way`: that, asked as it sets out; `off`: as it does, and how long it is under way. */
export function rushes(s: Scene, a: Actor, way: () => Way, secs: number, off?: (go: number) => void): void {
  const on = begins(s, a.id);
  const go = secs * RUSHES;
  if (s.calm || secs <= 0) return off?.(0);
  a.play = { coil: 1, strike: 0, tired: 0 };
  s.glide(a, { x: a.x - 22 - a.w * 0.14, y: a.y + 5, rot: -0.12 }, (secs - go) * 0.92, late);
  s.after(secs - go, () => {
    if (!on()) return;
    dashes(s, a, way(), go);
    off?.(go);
  });
}

/** One of hers is on its way, and at the end of it in `secs`, nose first. */
export function dashes(s: Scene, a: Actor, way: Way, secs: number): void {
  const here: Stand = { x: a.x, y: a.y, rot: a.rot };
  const { at } = s.fore(a.art);
  const by = (e: number): Stand => {
    const q = along(way, way.len * e);
    return between(here, bodyAt(a, at, q, turnOf(q, true)), smooth(0, 0.35, e));
  };
  s.course(a, by, secs, FASTER);
  a.play = { strike: 1, coil: 0, tired: 0, ...by(1) };
}

/** When one that goes faster and faster is a share `p` of its way along, as a share of its time. */
export const whenAt = (p: number): number => clamp(p) ** (1 / 1.8);

/** Whoever struck draws back from it, and one of hers has done with that and goes back to its place. */
function leaves(s: Scene, by: Actor, q: Heading, k: number, secs: number, on: () => boolean): void {
  const to = { x: by.x - q.dx * (90 + 60 * k), y: by.y - q.dy * 90 - 14, rot: turnOf(q, by.side === "hers") + 0.06 };
  by.play = { strike: SHUT, coil: 0, ...to };
  s.glide(by, to, secs * 1.1, late);
  if (by.side === "hers") s.after(secs * 0.8, () => on() && !by.gone && (by.play = null));
}

/** It backs out the way it came, round Maren, till it is before her again. */
function returns(s: Scene, by: Actor, way: Way, secs: number): void {
  const at = s.fore(by.art).shut;
  const back = reachX(way, s.m.maren.x + 230);
  const to = (e: number): Stand => {
    const q = along(way, lerp(way.len, back, e));
    return bodyAt(by, at, q, turnOf(q));
  };
  by.play = { strike: SHUT, coil: 0, ...to(1) };
  s.course(by, to, Math.max(0.3, secs * 1.1), late);
}

/** How fast all of the water goes out and comes back, and how soon it is still. */
const SWAY = { w: 13, z: 0.5 } as const;
/** All of the water is pushed the way a blow of weight `w` went: the picture of it, and each that swims in it as the wave gets there. */
function pushes(s: Scene, q: Heading, w: number, on: readonly FigureId[]): void {
  const far = s.lively * (28 + 30 * (seen(w) - 1)) * s.m.k;
  // What a spring gets of a push at its furthest is about this share of it.
  Object.assign(s.blows.push.v, { x: (q.dx * far * SWAY.w) / 0.55, y: (q.dy * far * SWAY.w) / 0.55 });
  for (const o of s.actors.values()) {
    if (on.includes(o.id) || o.gone || o.on !== null) continue;
    const d = Math.hypot(o.x - q.x, o.y - q.y);
    s.after(d / 3200, () => {
      if (o.gone || o.tween !== null || o.play !== null) return;
      const v = (s.lively * 420 * seen(w)) / (1 + d / 900);
      o.v["x"] = (o.v["x"] ?? 0) + q.dx * v;
      o.v["y"] = (o.v["y"] ?? 0) + q.dy * v;
    });
  }
}

/** `by`'s blow lands on `a`, and is felt for `told`: at the end of the way it came down, or `where` it says, where it came down none. `then`: what `by` does after it, where that is not to draw back; `teeth`: what it leaves on a body, where nobody's own body struck it. */
export function lands(s: Scene, a: Actor, by: Actor | undefined, where: LaneNow | Heading | undefined, blow: Heft, told: number, then?: (left: number) => void, teeth: Strikes | null = "darts"): void {
  const l = where !== undefined && "way" in where ? where : undefined;
  const now = s.blows;
  const hers = a.side === "hers";
  const her = a.id === FIG.hero;
  const { n } = blow;
  // One of hers is struck as hard as the strike comes, however little of it that one can take.
  const w = Math.max(blow.felt, her ? 0 : force(l?.way.lane.amount ?? 0));
  const k = seen(w);
  const { on: further } = now;
  const next = further === null || l === undefined ? undefined : s.actor(further.id);
  now.on = null;
  if (by !== undefined && a.id !== by.id && now.past === by.id) now.past = null;
  const whole = (next === undefined ? feltMs(blow.felt) : throughMs(blow.felt)) / 1000;
  // The one that ends the hunt is told together with that end, which is longer.
  const secs = Math.min(told, whole);
  const reached = l === undefined ? null : meets(l, a);
  const off = l === undefined || her ? null : bitten(s, l);
  const q: Heading = where !== undefined && !("way" in where) ? where : reached === null ? { x: a.x + a.w * 0.4, y: a.y, dx: hers ? -1 : 1, dy: 0 } : off === null ? along(l!.way.way, reached) : along(off, off.len);
  const p = { x: q.x + q.dx * 12, y: q.y + q.dy * 12 };
  const does = by === undefined ? teeth : strikesOf(by.art);
  // Of a guard that lives through it, it is told what it stopped; what it lost is on its plate as this is told.
  const held = blow.held !== undefined && next === undefined;
  if (held) s.tells({ s: String(blow.held), held: true, hard: 0.4 * k, x: p.x + 14, y: p.y - 22, good: true, age: 0 });
  else if (n > 0) {
    const says = { s: `−${n}`, hard: seen(blow.w) };
    // She comes back to where she was, and is not under it then.
    s.tells({ ...says, x: Math.max(p.x + 10, her ? a.goal.x + a.w * 0.36 + wideOf(says, s.over().px) / 2 : 0), y: p.y - 22, good: !hers, age: 0 });
  }
  if (l !== undefined) Object.assign(l, next === undefined ? { done: true, surge: -1, came: 0 } : { came: Math.max(l.came, l.stop) });
  const on = by === undefined ? () => false : begins(s, by.id);
  if (s.calm) return;
  // Hurried, it is there all the same. Regression (filmed 2026-12-24): the one that ended the hunt had half its way before it.
  if (by?.tween?.by !== undefined) Object.assign(by, by.tween.by(1), { tween: null });
  if (secs <= 0) {
    // The water holds its breath with the one that ends the hunt (scene.ts `felled`); then whoever struck it goes home.
    if (by?.side === "hers") s.after(0.03, () => on() && !by.gone && leaves(s, by, q, k, whole * 0.7, on));
    const { limb } = now;
    if (limb !== null) s.after(0.03, () => draws(s, limb));
    return;
  }
  const pace = secs / whole;
  const hold = (pace * holdMs(blow.felt)) / 1000;
  now.still = s.clock + hold;
  // One struck again and again is not lit up whole each time.
  a.flash = held ? 0 : her ? 1 : (0.45 + 0.55 * k) * (now.contacts.some((c) => c.who === a.id && s.clock - c.at < 0.4) ? 0.5 : 1);
  now.contacts.push({ ...p, who: a.id, dx: q.dx, dy: q.dy, at: s.clock, k, hold, hers, seed: s.dice(), ...(held ? { held } : {}) });
  a.hit = held ? a.hit : Math.max(a.hit, 0.5);
  // One that is on its way to somebody goes on, whatever a guard it met throws after it.
  const bound = a.tween?.by !== undefined || now.past === a.id;
  // One that holds leans into it, and is no more than moved.
  if (!bound) Object.assign(a, { play: { ...a.play, ...(held ? { coil: 0.7, x: a.x - q.dx * 12, y: a.y - q.dy * 12 } : { hit: 1 }) }, tween: null });
  if (n > 0 && !held && does !== null) marked(s, a, q, k, by, does);
  // Its jaws shut on whoever it bites, while the water holds.
  if (by?.side === "hunt" && does === "darts" && next === undefined && !by.gone) s.after(hold * 0.45, () => {
    if (!on()) return;
    const at = bodyAt(by, s.fore(by.art).shut, { x: q.x + q.dx * 14, y: q.y + q.dy * 14 }, by.rot);
    by.play = { ...by.play, ...at, strike: SHUT };
    Object.assign(by, at, { strike: SHUT });
  });
  const shove = (120 + 420 * k) * (her ? 1 : held ? 0.3 : 0.6);
  Object.assign(now.give.v, { x: q.dx * shove, y: q.dy * shove + 60 * k });
  s.after(hold, () => {
    if (blow.felt >= PUSHES) pushes(s, q, blow.felt, by === undefined ? [a.id] : [a.id, by.id]);
    a.shake = held ? 0.2 : 0.5 + 0.6 * k;
    if (held) {
      if (!bound) {
        a.play = a.gone ? a.play : null;
        a.v["x"] = q.dx * (120 + 260 * k);
        a.v["y"] = q.dy * (120 + 260 * k);
      }
    } else if (!bound) {
      a.play = { ...(a.gone ? a.play : null), hit: 1, rot: a.goal.rot + Math.sign(q.dx) * (0.05 + 0.2 * k) };
      a.v["x"] = q.dx * (240 + 1080 * k);
      a.v["y"] = q.dy * (240 + 700 * k);
      s.after(0.1 + 0.14 * k, () => (a.play = a.gone ? a.play : null));
    }
    // What it brought with it goes back the way it came.
    if (held) s.spray(p, { dx: -q.dx, dy: -q.dy }, 0.6 * k, false);
    else s.spray(p, q, k, hers);
    if (by === undefined || by.gone || !on()) return;
    if (then !== undefined) return then(secs - hold);
    if (next !== undefined) {
      // Through: it goes on past whoever stood in its way, to whoever is next there, while that one begins to sink.
      const all = secs - hold + (pace * further!.after) / 1000;
      const way = Math.min(all, (pace * PAST) / 1000);
      now.past = by.id;
      return s.after(all - way, () => {
        if (!on()) return;
        if (does === "darts" || does === "sweeps") goes(s, by, l!, reached!, meets(l!, next), way, on);
        else runs(s, l!, now.limb, reached!, meets(l!, next), way, on);
      });
    }
    // It tears itself off, and draws back.
    if (by.side === "hunt" && (reaches(does) || does === "own")) {
      if (now.limb !== null) draws(s, now.limb);
      by.play = { strike: does === "sends" ? 0 : SHUT, coil: 0 };
      return;
    }
    if (off !== null && by.side === "hunt") return returns(s, by, off, secs - hold);
    leaves(s, by, q, held ? k + 0.8 : k, secs - hold, on);
  });
}

/** `n` of its Sting burns `a`: from within, at each of the threads that hang on it, one after another, and all of it draws up. */
export function burned(s: Scene, a: Actor, n: number, secs: number): void {
  const k = force(n);
  const hers = a.side === "hers";
  const all = [0.24, 0.5, 0.76].map((u) => bodyOf(s, a, u));
  if (n > 0) s.tells({ x: all[1]!.x + 14, y: all[1]!.y - Math.min(70, a.h * 0.36), s: `−${n}`, good: !hers, age: 0, hard: k });
  if (s.calm || secs <= 0) return;
  a.play = { ...(a.gone ? a.play : null), hit: 1, coil: 0.6 };
  a.shake = 1;
  a.swell = -0.16;
  a.flash = 0.4 + 0.4 * k;
  for (const [j, { x, y }] of all.entries()) s.after(secs * 0.14 * j, () => {
    s.blows.contacts.push({ x, y, who: a.id, dx: j === 0 ? -0.5 : 0.5, dy: 0.86, at: s.clock, k: 0.08 + 0.26 * k, hold: secs * 0.1, hers, seed: s.dice() });
    a.swell = -0.12;
  });
  s.after(secs * 0.8, () => (a.play = a.gone ? a.play : null));
}

/** The strike of one of hers comes to nothing at `p`: a small knock, and it is thrown back off it. */
export function glances(s: Scene, a: Actor, p: Heading, secs: number): void {
  const on = begins(s, a.id);
  if (s.calm || secs <= 0) return;
  s.blows.contacts.push({ ...p, who: a.id, at: s.clock, k: 0.08, hold: 0.03, hers: true, seed: s.dice() });
  a.play = { strike: 0, coil: 0.3, hit: 0.6 };
  s.glide(a, { x: a.x - p.dx * 110, y: a.y - p.dy * 110 - 20, rot: -0.34 }, secs, late);
  s.after(secs * 0.7, () => on() && !a.gone && (a.play = null));
}

/** What was thrown comes back to whoever threw it. */
function draws(s: Scene, limb: Limb): void {
  const [t0, from] = [s.clock, limb.tip];
  limb.back = true;
  const tick = (): void => {
    if (s.blows.limb !== limb) return;
    const u = clamp((s.clock - t0) / 0.2);
    limb.tip = from * (1 - u * u * (3 - 2 * u));
    // Slack as it comes home.
    limb.sag = Math.sin(Math.PI * clamp(u * 1.15));
    limb.sway = 0.8 * limb.sag;
    if (u < 1) s.after(0.012, tick);
    else s.blows.limb = null;
  };
  tick();
}

/** The arm of `a` that is out on a strike, or null. */
export const outOf = (s: Scene, a: Pick<Actor, "id">): Out | null => {
  const { limb } = s.blows;
  return limb === null || limb.sent || limb.who !== a.id || limb.tip <= 0 ? null : { way: limb.l.way.way, tip: limb.tip, sway: limb.sway, sag: limb.sag, wide: limb.l.way.wide, clock: s.clock };
};

/** Whether one of the school `a` is on its way to whom it strikes. */
export const isAway = (s: Scene, a: Pick<Actor, "id">): boolean => {
  const { limb } = s.blows;
  return limb !== null && limb.sent && limb.who === a.id && limb.tip > 0;
};
/** That one: from its place among them, nose first down the way that was shown, and home again. */
export function sentFigure(s: Scene): readonly Figure[] {
  const q = s.blows.limb;
  const a = q === null ? undefined : s.actor(q.who);
  if (q === null || a === undefined || !isAway(s, a)) return [];
  const to = along(q.l.way.way, q.tip);
  const out = smooth(0, 150, q.tip);
  const p = bodyAt(a, s.fore(a.art, 1).at, to, turnOf(to));
  return [{
    id: `${a.id} one`, art: a.art, x: lerp(a.x - a.w * 0.2, p.x, out), y: lerp(a.y, p.y, out), h: a.h, rot: p.rot * out, f: q.back ? 1 : -1, roll: 0, light: 1, pale: 0,
    motion: { t: a.beat + a.seed, breath: 0, strike: out, coil: 0, recoil: 0, sink: 0, leave: 0, held: 0, n: 1, then: 1 },
  }];
}

/** A blow leaves its mark on whoever it was, where it met the body, beside those that are there. */
function marked(s: Scene, a: Actor, q: Heading, k: number, who: Actor | undefined, by: Strikes): void {
  const all = (s.blows.marks.get(a.id) ?? []).slice(a.side === "hers" ? -5 : -1);
  // No larger than the mouth that made it.
  const r = Math.min((15 + 17 * k) * Math.min(1, a.h / 150 + 0.3), who === undefined ? 14 : 5 + who.h * 0.15);
  const on = s.spot(a.id, q, r, all.map((x) => x.on())) ?? s.spot(a.id, q, r, []);
  if (on !== null) s.blows.marks.set(a.id, [...all, { on, at: s.clock, secs: MARKED[a.side === "hers" ? "hers" : "theirs"], look: markOf(who !== undefined && CLAWS.includes(animal(who.art)) ? "sweeps" : by, r, k) }]);
}

export function stepBlows(s: Scene, dt: number): void {
  const now = s.blows;
  if (s.clock >= now.still) for (const a of s.actors.values()) if (a.flash > 0) follow(a, "flash", 0, 26, dt);
  follow(now.give, "x", 0, 30, dt, 0.42);
  follow(now.give, "y", 0, 30, dt, 0.42);
  follow(now.push, "x", 0, SWAY.w, dt, SWAY.z);
  follow(now.push, "y", 0, SWAY.w, dt, SWAY.z);
  now.contacts = now.contacts.filter((c) => s.clock < c.at + c.hold + SEEN);
  for (const [id, all] of now.marks) {
    const left = all.filter((q) => s.clock < q.at + q.secs);
    if (left.length === 0) now.marks.delete(id);
    else if (left.length < all.length) now.marks.set(id, left);
  }
}

/** The water is quiet again. */
export function stillBlows(s: Scene): void {
  const now = s.blows;
  now.contacts = [];
  now.marks.clear();
  now.strokes.clear();
  Object.assign(now, { limb: null, still: 0, row: null, on: null, past: null });
  for (const q of [now.give, now.push]) Object.assign(q, { v: {}, x: 0, y: 0 });
}
