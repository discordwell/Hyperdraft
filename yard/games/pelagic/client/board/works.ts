// What a card of hers does, on its way and as it lands: something comes out of the card or out of Maren, goes to whoever it
// is for, and lands there as a strike does (blows.ts `lands`). Each goes by the stage's own clock from the moment it is
// let go: a card played before the one before it has landed hurries the telling and not the water, so what that one threw
// goes on beside it and lands when it gets there. State and motion only; how it looks is skin-works.ts's.

import type { Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import { feltMs, holdOf } from "../blow.ts";
import { FIG } from "../shape.tsx";
import type { Works } from "../works.ts";
import { COMES, GATHERS, readDoing } from "../works.ts";
import type { Strikes } from "./blows.ts";
import { lands } from "./blows.ts";
import type { Pt } from "./measure.ts";
import { clamp } from "./measure.ts";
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
  n: number | null;
  /** Where it goes in, which moves with whoever it is for until it has landed. */
  into: Into;
  /** When it landed, and how long the water stood still for it. */
  landed: number | null;
  hold: number;
};

export type WorksNow = { readonly all: Work[]; made: number };
export const newWorks = (): WorksNow => ({ all: [], made: 0 });

/** How long each is still seen once it has landed, in seconds. */
const AFTER: Readonly<Record<Works, number>> = { bites: 1.05, arm: 0.5, jet: 0.42, boils: 0.6, quake: 0.7, ink: 0.9, vent: 0 };
/** What each leaves on a body; hot water and ink leave no teeth. */
const LEAVES: Readonly<Record<Works, Strikes | null>> = { bites: "darts", arm: "throws", jet: null, boils: null, quake: null, ink: null, vent: null };

/** Where a thing of hers comes out of her: an arm from under her head, water and ink from her siphon. */
export const armRoot = (M: Actor): Pt => ({ x: M.x + M.w * 0.1, y: M.y + M.h * 0.06 });
export const siphon = (M: Actor): Pt => ({ x: M.x + M.w * 0.22, y: M.y + M.h * 0.02 });

/** Where a small thing that comes out of a card let go right over whoever it is for starts its run: back toward Maren, and lower. */
const RUN = { x: 300, y: 130 } as const;

/** Where it goes in: at the front of whoever it is for, or from under. */
function into(s: Scene, a: Actor, how: Works, from: Pt): Into {
  if (how === "boils" || how === "quake" || how === "vent") return { x: a.x - a.w * 0.06, y: a.y + a.h * 0.26, dx: 0.12, dy: -0.99 };
  const nose = s.fore(a.art).at;
  const off = how === "bites" ? { x: -a.f * nose.x * a.h * 0.7, y: (nose.y + 0.05) * a.h } : { x: -a.w * 0.24, y: a.h * 0.04 };
  const p = { x: a.x + off.x * Math.cos(a.rot) - off.y * Math.sin(a.rot), y: a.y + off.x * Math.sin(a.rot) + off.y * Math.cos(a.rot) };
  const at = how === "bites" ? run(p, from) : from;
  const d = Math.hypot(p.x - at.x, p.y - at.y) || 1;
  return { ...p, dx: (p.x - at.x) / d, dy: (p.y - at.y) / d };
}

/** Where something small sets out from for `p`: a little back from the card it comes out of, or, let go too near, from where it has a run at it. */
export function run(p: Pt, from: Pt): Pt {
  const [dx, dy] = [p.x - from.x, p.y - from.y];
  const d = Math.hypot(dx, dy) || 1;
  return dx > RUN.x * 0.8 ? { x: from.x - (dx / d) * 50, y: from.y - (dy / d) * 50 } : { x: p.x - RUN.x, y: p.y + RUN.y };
}

function begins(s: Scene, to: string | undefined): void {
  const { how, to: all } = readDoing(to);
  const M = s.actor(FIG.hero);
  if (M === undefined || s.calm) return;
  const comes = COMES[how] / 1000;
  const gathers = comes * GATHERS[how];
  for (const id of all) {
    const a = s.actor(id);
    if (a === undefined) continue;
    const from = how === "bites" ? (s.enterFrom ?? { x: M.x + M.w * 0.3, y: M.y - M.h * 0.2 }) : how === "arm" ? armRoot(M) : siphon(M);
    s.works.all.push({ id: s.works.made++, how, to: id, at: s.clock, comes, gathers, from, seed: s.dice(), n: null, into: into(s, a, how, from), landed: null, hold: 0 });
  }
  // She gathers herself, and lets it go.
  M.play = { coil: 1, strike: 0 };
  const lets = how === "arm" ? { x: M.goal.x + 26, y: M.goal.y - 6, rot: 0.08 } : how === "jet" || how === "ink" ? { x: M.goal.x - 34, y: M.goal.y - 4, rot: -0.1 } : null;
  if (how === "arm") s.glide(M, { x: M.goal.x - 22, y: M.goal.y + 4, rot: -0.08 }, gathers, late);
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

/** It is there, and takes `n`. */
function gets(s: Scene, w: Work, n: number, secs: number): void {
  const a = s.actor(w.to);
  w.n = n;
  w.landed = s.clock;
  w.hold = secs * holdOf(n);
  if (a === undefined) return;
  lands(s, a, undefined, w.into, n, secs, LEAVES[w.how]);
  if (w.how === "boils" || w.how === "vent" || w.how === "jet") s.glows.push({ who: a.id, kind: "scald", at: s.clock });
}

/** The beats of it: `works`, as it sets out, and `meets`, as it takes what it takes. */
export function works(s: Scene, b: Extract<Beat, { readonly beat: "own" }>, secs: number): void {
  if (b.move === "works") return begins(s, b.to);
  if (b.move !== "meets") return;
  const n = b.n ?? 0;
  const { how } = readDoing(b.to);
  const a = s.actor(b.who);
  if (a === undefined) return;
  const felt = secs > 0 ? secs : s.calm ? 0 : feltMs(n) / 1000;
  const w = s.works.all.find((x) => x.to === b.who && x.how === how && x.n === null);
  if (w === undefined) {
    // Nothing of it was seen to come, or the food that burns brought it.
    lands(s, a, undefined, into(s, a, how, s.m.food), n, felt, LEAVES[how]);
    if (how === "vent" && !s.calm) s.glows.push({ who: a.id, kind: "scald", at: s.clock });
    return;
  }
  // The telling was hurried past it: it takes what it takes when it gets there.
  if (s.clock < w.at + w.comes - 0.05 && secs <= 0) w.n = n;
  else gets(s, w, n, felt);
}

export function stepWorks(s: Scene): void {
  const now = s.works;
  if (now.all.length === 0) return;
  for (const w of now.all) if (w.landed === null || w.how === "bites") {
    const a = s.actor(w.to);
    if (a !== undefined && !a.gone) w.into = into(s, a, w.how, w.from);
    if (w.landed === null && w.n !== null && s.clock >= w.at + w.comes) gets(s, w, w.n, feltMs(w.n) / 1000);
  }
  // One that is never told has gone by.
  const left = now.all.filter((w) => (w.landed === null ? s.clock < w.at + w.comes + 2 : s.clock < w.landed + w.hold + AFTER[w.how]));
  if (left.length < now.all.length) now.all.splice(0, now.all.length, ...left);
}

/** How far a work has come: `g` of its gathering, `u` of its way, `t` seconds since it let go of whoever it met (less than nothing until then). */
export function passed(s: Scene, w: Work): { readonly g: number; readonly u: number; readonly t: number } {
  const t = s.clock - w.at;
  return { g: clamp(t / Math.max(0.01, w.gathers)), u: w.landed !== null ? 1 : clamp((t - w.gathers) / Math.max(0.01, w.comes - w.gathers)), t: w.landed === null ? -1 : s.clock - w.landed - w.hold };
}
