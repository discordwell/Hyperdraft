// What a card of hers does, on its way and as it lands: something comes out of the card or out of Maren, goes to whoever it
// is for, and lands there as a strike does (blows.ts `lands`). Each goes by the stage's own clock from the moment it is
// let go: a card played before the one before it has landed hurries the telling and not the water, so what that one threw
// goes on beside it and lands when it gets there. Where the card has one of hers strike, her arm knocks that one on its way
// or has hold of whom it strikes, and the strike itself is the stage's. State and motion only; how it looks is skin-works.ts's.

import type { Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import { heftOf } from "../beats.tsx";
import type { Heft } from "../blow.ts";
import { feltMs, holdMs } from "../blow.ts";
import { FIG } from "../shape.tsx";
import type { Works } from "../works.ts";
import { COMES, GATHERS, GIVEN, readDoing } from "../works.ts";
import type { Strikes } from "./blows.ts";
import { bodyOf, holdOf, lands } from "./blows.ts";
import type { Pt } from "./measure.ts";
import { clamp, lerp } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import { late } from "./skin-paint.ts";

/** Where it goes in, and which way. */
export type Into = Pt & { readonly dx: number; readonly dy: number };
export type Work = {
  readonly id: number;
  readonly how: Works;
  readonly to: FigureId;
  readonly at: number;
  /** How long it takes to get there, in seconds, and how much of that it gathers first. */
  readonly comes: number;
  readonly gathers: number;
  readonly from: Pt;
  readonly seed: number;
  /** What it takes, once that is told. */
  blow: Heft | null;
  /** Where it goes in, which moves with whoever it is for until it has landed. */
  readonly on: () => Pt;
  into: Into;
  /** When it landed, and how long the water stood still for it, or how long her arm keeps hold. */
  landed: number | null;
  hold: number;
  /** The one of hers that is hurled, and where her fist is in its back. */
  readonly ball: (Pt & { readonly id: FigureId }) | null;
  /** Where each food lay that is Vented. */
  readonly food: readonly Pt[];
  /** What her arm goes round, where it holds: half as high as it is there, and how far along it the arm goes. */
  readonly round: { readonly r: number; readonly dx: number; readonly dy: number } | null;
};

export type WorksNow = { readonly all: Work[]; made: number };
export const newWorks = (): WorksNow => ({ all: [], made: 0 });

/** How long each is still seen once it has landed, in seconds. */
const AFTER: Readonly<Record<Works, number>> = { bites: 1.05, arm: 0.5, jet: 0.42, boils: 0.6, quake: 0.7, ink: 0.9, hurls: 0.3, knocks: 0.5, holds: 0.62, vents: 0.42, sends: 0.3, stings: 0.45, gives: 0.42 };
/** What each leaves on a body; hot water and ink leave no teeth. */
const LEAVES: Readonly<Record<Works, Strikes | null>> = { bites: "darts", arm: "throws", jet: null, boils: null, quake: null, ink: null, hurls: null, knocks: null, holds: null, vents: null, sends: null, stings: null, gives: null };

/** Where a thing of hers comes out of her: an arm from under her head, water and ink from her siphon. */
export const armRoot = (M: Pick<Actor, "x" | "y" | "w" | "h">): Pt => ({ x: M.x + M.w * 0.1, y: M.y + M.h * 0.06 });
export const siphon = (M: Actor): Pt => ({ x: M.x + M.w * 0.22, y: M.y + M.h * 0.02 });

/** Where a small thing that comes out of a card let go right over whoever it is for starts its run: back toward Maren, and lower. */
const RUN = { x: 300, y: 130 } as const;

/** How far behind the front of a body each goes in. */
const DEEP: Readonly<Record<Works, number>> = { bites: 0.15, arm: 0.26, jet: 0.26, boils: 0.44, quake: 0.44, ink: 0.26, hurls: 0.22, knocks: 0.84, holds: 0.2, vents: 0.32, sends: 0.26, stings: 0.24, gives: 0.4 };
/** How far along a body her arm goes round it, and how long it keeps hold of one that nothing strikes; how long after the strike it lets go, in seconds. */
const ROUND = 0.42;
const KEEPS = 1.5;
const LETS = 0.16;
/** Whether whoever is there lies so low that nothing comes at it from under. */
export const low = (s: Scene, p: Pt): boolean => p.y + RUN.y > s.m.H - 30;

const UNDER: readonly Works[] = ["boils", "quake"];
/** Those her arm does. */
export const ARMS: readonly Works[] = ["arm", "hurls", "knocks", "holds"];

/** The place on a body where it will go in, which moves with that. */
function placeOf(s: Scene, a: Actor, how: Works): () => Pt {
  const p = bodyOf(s, a, DEEP[how]);
  return UNDER.includes(how) ? holdOf(s, a, { x: p.x, y: p.foot }, { dx: 0, dy: -1 }) : holdOf(s, a, p, { dx: -a.f, dy: 0 });
}

/** Which way it goes in there. */
function into(s: Scene, { x, y }: Pt, how: Works, from: Pt): Into {
  if (UNDER.includes(how)) return { x, y, dx: 0.12, dy: -0.99 };
  // Her fist comes round behind one of hers, and drives it on.
  if (how === "knocks") return { x, y, dx: 1, dy: 0 };
  const at = how === "bites" ? run(s, { x, y }, from) : from;
  const d = Math.hypot(x - at.x, y - at.y) || 1;
  return { x, y, dx: (x - at.x) / d, dy: (y - at.y) / d };
}

/** Where something small sets out from for `p`: a little back from the card it comes out of, or, let go too near, from where it has a run at it. */
export function run(s: Scene, p: Pt, from: Pt): Pt {
  const [dx, dy] = [p.x - from.x, p.y - from.y];
  const d = Math.hypot(dx, dy) || 1;
  return dx > RUN.x * 0.8 ? { x: from.x - (dx / d) * 50, y: from.y - (dy / d) * 50 } : { x: p.x - RUN.x, y: p.y + (low(s, p) ? -RUN.y : RUN.y) };
}

/** Her arm has hold of it: it does not come to meet whoever strikes it. */
export const isHeld = (s: Scene, id: FigureId): boolean => s.works.all.some((w) => w.how === "holds" && w.to === id && (w.landed === null || s.clock < w.landed + w.hold));

function begins(s: Scene, who: FigureId, to: string | undefined, n: number): void {
  const { how, to: all, kept } = readDoing(to);
  const M = s.actor(FIG.hero);
  if (M === undefined || s.calm) return;
  if (kept !== null) return reaches(s, M, how, all, kept, n);
  const by = how === "sends" ? s.actor(who) : undefined;
  if (by !== undefined) by.swell = -0.14;
  const comes = COMES[how] / 1000;
  const gathers = comes * GATHERS[how];
  for (const id of all) {
    const a = s.actor(id);
    if (a === undefined) continue;
    const from = by !== undefined ? { x: by.x + by.f * by.w * 0.34, y: by.y } : how === "bites" ? (s.enterFrom ?? { x: M.x + M.w * 0.3, y: M.y - M.h * 0.2 }) : ARMS.includes(how) ? armRoot(M) : siphon(M);
    const on = placeOf(s, a, how);
    const thrown = how === "hurls" ? s.actor(who) : undefined;
    const ball = thrown === undefined ? null : { id: who, x: thrown.x - thrown.w * 0.3, y: thrown.y };
    s.works.all.push({ id: s.works.made++, how, to: id, at: s.clock, comes, gathers, from, seed: s.dice(), blow: null, on, into: into(s, on(), how, ball ?? from), landed: null, hold: 0, ball, food: [], round: how === "holds" ? roundOf(s, a) : null });
    if (thrown !== undefined) hurls(s, s.works.all.at(-1)!, thrown);
  }
  if (how !== "sends") throwsIt(s, M, how, comes, gathers);
}

/** Out of where the keepsake hangs, or of Maren's arms for one that has no place on the page. It is there `n` ms on, and sets out in time for that. What takes no health does so by the water's own clock. */
function reaches(s: Scene, M: Actor, how: Works, all: readonly FigureId[], kept: string, n: number): void {
  const [has, comes] = [n > 0 ? n / 1000 : COMES[how] / 1000, Math.min(n > 0 ? n : COMES[how], COMES[how]) / 1000];
  const goes = (): void => {
    const from = s.keptAt(kept) ?? armRoot(M);
    for (const id of all) {
      const a = s.actor(id);
      const on = a === undefined ? s.placeOf(id) : placeOf(s, a, how);
      if (on === null) continue;
      const w: Work = { id: s.works.made++, how, to: id, at: s.clock, comes, gathers: comes * GATHERS[how], from, seed: s.dice(), blow: null, on, into: into(s, on(), how, from), landed: null, hold: 0, ball: null, food: [], round: null };
      s.works.all.push(w);
      if (how !== "sends") s.after(comes, () => {
        Object.assign(w, { landed: s.clock, n: 0 });
        if (how === "gives") s.fizz(w.into.x, w.into.y, 5);
      });
    }
  };
  if (has > comes) s.after(has - comes, goes);
  else goes();
}

/** Maren gathers herself, and lets it go. */
function throwsIt(s: Scene, M: Actor, how: Works, comes: number, gathers: number): void {
  M.play = { coil: 1, strike: 0 };
  const reaches = ARMS.includes(how);
  const lets = reaches ? { x: M.goal.x + 26, y: M.goal.y - 6, rot: 0.08 } : how === "jet" || how === "ink" ? { x: M.goal.x - 34, y: M.goal.y - 4, rot: -0.1 } : null;
  if (reaches) s.glide(M, { x: M.goal.x - 22, y: M.goal.y + 4, rot: -0.08 }, gathers, late);
  const [n, own] = [s.works.made, M.play];
  s.after(gathers, () => {
    if (M.gone || M.play !== own) return;
    M.play = { strike: how === "bites" ? 0.6 : 1, coil: 0 };
    if (lets !== null) s.glide(M, lets, comes - gathers, late);
    const now = M.play;
    s.after(comes - gathers + 0.2, () => {
      if (M.play === now && s.works.made === n) M.play = null;
    });
  });
}

/** Threads go out from `by` to `a`, cling and burn there, and are drawn in again. */
export function stings(s: Scene, by: Actor, a: Actor, secs: number): void {
  const on = placeOf(s, a, "stings");
  const from = by.id === FIG.hero ? armRoot(by) : { x: by.x + by.f * by.w * 0.3, y: by.y + by.h * 0.1 };
  const w: Work = { id: s.works.made++, how: "stings", to: a.id, at: s.clock, comes: secs, gathers: 0, from, seed: s.dice(), blow: null, on, into: into(s, on(), "stings", from), landed: null, hold: 0, ball: null, food: [], round: null };
  s.works.all.push(w);
  s.after(secs, () => Object.assign(w, { landed: s.clock, n: 0 }));
}

/** Food of the fall is burned: it heats where it lies, and goes up into the hunter, all of it there in `secs`. */
function vents(s: Scene, who: FigureId, to: string | undefined, n: number, secs: number): void {
  const id = readDoing(to).to[0]!;
  const a = s.actor(id);
  const food = s.burns(n);
  if (a === undefined || s.calm) return;
  const comes = secs > 0 ? secs : COMES.vents / 1000;
  const gathers = comes * GATHERS.vents;
  const from = { x: food.reduce((sum, p) => sum + p.x, 0) / food.length, y: food.reduce((sum, p) => sum + p.y, 0) / food.length };
  const on = placeOf(s, a, "vents");
  s.works.all.push({ id: s.works.made++, how: "vents", to: id, at: s.clock, comes, gathers, from, seed: s.dice(), blow: null, on, into: into(s, on(), "vents", from), landed: null, hold: 0, ball: null, food, round: null });
  s.mood.quake = Math.max(s.mood.quake, 0.2 + 0.08 * Math.min(5, n));
  s.after(gathers, () => s.fizz(from.x, from.y, 5 + Math.min(9, 2 * n)));
  const M = s.actor(FIG.hero);
  if (who === FIG.hero && M !== undefined && (M.play === null || M.play.coil === undefined)) throwsIt(s, M, "vents", comes, gathers);
}

/** What her arm goes round. */
function roundOf(s: Scene, a: Actor): NonNullable<Work["round"]> {
  const [p, q] = [bodyOf(s, a, DEEP.holds), bodyOf(s, a, DEEP.holds + ROUND)];
  return { r: clamp((p.foot - p.y + q.foot - q.y) / 2, 26, 170), dx: q.x - p.x, dy: q.y - p.y };
}

/** One of hers, curled up, goes over and over through the water at whoever it is hurled at. */
function hurls(s: Scene, w: Work, f: Actor): void {
  s.past.dead.add(f.id);
  Object.assign(f, { tween: null, play: { tense: 1, sleep: 0, lie: 0, doze: 0, s: 0.9 } });
  s.after(w.gathers, () => {
    if (f.gone) return;
    const from = { x: f.x, y: f.y };
    Object.assign(f, { flash: 0.5, play: { ...f.play, hit: 1, s: 0.82 } });
    s.spray(from, { dx: 1, dy: 0 }, 0.2, true);
    s.course(f, (e) => ({ x: lerp(from.x, w.into.x, e), y: lerp(from.y, w.into.y, e) - 56 * Math.sin(Math.PI * e), rot: 15 * e }), w.comes - w.gathers, (t) => t ** 1.3);
  });
}

/** Her fist is in the back of one of hers, and it is on its way. */
function knocked(s: Scene, w: Work, a: Actor | undefined): void {
  w.landed = s.clock;
  if (a === undefined || a.gone) return;
  s.blows.contacts.push({ x: w.into.x, y: w.into.y, who: a.id, dx: w.into.dx, dy: w.into.dy, at: s.clock, k: 0.1, hold: 0.04, hers: true, seed: s.dice() });
  s.spray(w.into, w.into, 0.1, true);
  a.shake = 0.4;
  Object.assign(a.v, { x: w.into.dx * 420, y: w.into.dy * 320 });
}

/** She has hold of it, until it has been struck. */
function holds(s: Scene, w: Work, a: Actor | undefined): void {
  Object.assign(w, { landed: s.clock, hold: KEEPS });
  if (a === undefined || a.gone) return;
  a.shake = 0.5;
  a.v["x"] = -260;
  s.fizz(w.into.x, w.into.y, 8);
}

/** It is there, and takes `n`. */
function gets(s: Scene, w: Work, blow: Heft, secs: number): void {
  const a = s.actor(w.to);
  if (w.how === "knocks") return knocked(s, w, a);
  const ball = w.ball === null ? undefined : s.actor(w.ball.id);
  if (ball !== undefined) Object.assign(ball, { gone: true, fade: 0, tween: null });
  w.blow = blow;
  w.landed = s.clock;
  w.hold = (secs * holdMs(blow.felt)) / feltMs(blow.felt);
  if (a === undefined) return;
  lands(s, a, undefined, w.into, blow, secs, undefined, LEAVES[w.how]);
  if (w.how === "boils" || w.how === "jet" || w.how === "vents") s.scalds(a);
}

/** The beats of it: `works` or `vent`, as it sets out, and `meets`, as it takes what it takes. */
export function works(s: Scene, b: Extract<Beat, { readonly beat: "own" }>, secs: number): void {
  if (b.move === "works") return begins(s, b.who, b.to, b.n ?? 0);
  if (b.move === "vent") return vents(s, b.who, b.to, b.n ?? 1, secs);
  if (b.move !== "meets") return;
  const blow = heftOf(b);
  const { how } = readDoing(b.to);
  const a = s.actor(b.who);
  if (a === undefined) return;
  const felt = secs > 0 ? secs : s.calm ? 0 : feltMs(blow.felt) / 1000;
  const w = s.works.all.find((x) => x.to === b.who && x.how === how && x.blow === null);
  if (w === undefined) {
    if (how === "knocks") return;
    // Nothing of it was seen to come.
    return lands(s, a, undefined, into(s, placeOf(s, a, how)(), how, s.m.food), blow, felt, undefined, LEAVES[how]);
  }
  // The telling was hurried past it: it takes what it takes when it gets there.
  if (s.clock < w.at + w.comes - 0.05 && secs <= 0) w.blow = blow;
  else gets(s, w, blow, felt);
}

export function stepWorks(s: Scene): void {
  const now = s.works;
  if (now.all.length === 0) return;
  for (const w of now.all) if (w.landed === null || w.how === "bites" || w.how === "holds" || w.how === "gives") {
    const a = s.actor(w.to);
    if (a !== undefined && !a.gone) w.into = into(s, w.on(), w.how, w.ball ?? w.from);
    if (w.how === "holds") {
      if (w.landed === null && s.clock >= w.at + w.comes) holds(s, w, a);
      const struck = w.landed === null ? undefined : s.blows.contacts.find((c) => c.who === w.to && c.at >= w.landed!);
      if (struck !== undefined || a === undefined || a.gone) w.hold = Math.min(w.hold, (struck === undefined ? s.clock : struck.at + struck.hold + LETS) - w.landed!);
      continue;
    }
    if (w.landed === null && w.blow !== null && s.clock >= w.at + w.comes) gets(s, w, w.blow, feltMs(w.blow.felt) / 1000);
  }
  // One that is never told has gone by, and with it whoever was hurled.
  for (const w of now.all) if (w.ball !== null && w.landed === null && s.clock >= w.at + w.comes + 2) Object.assign(s.actor(w.ball.id) ?? {}, { gone: true, fade: 0 });
  const left = now.all.filter((w) => (w.landed === null ? s.clock < w.at + w.comes + 2 : s.clock < w.landed + w.hold + AFTER[w.how]));
  if (left.length < now.all.length) now.all.splice(0, now.all.length, ...left);
}

/** How far a work has come: `g` of its gathering, `u` of its way, `t` seconds since it let go of whoever it met (less than nothing until then). */
export function passed(s: Scene, w: Work): { readonly g: number; readonly u: number; readonly t: number } {
  const t = s.clock - w.at;
  return { g: clamp(t / Math.max(0.01, w.gathers)), u: w.landed !== null ? 1 : clamp((t - w.gathers) / Math.max(0.01, w.comes - w.gathers)), t: w.landed === null ? -1 : s.clock - w.landed - w.hold };
}
