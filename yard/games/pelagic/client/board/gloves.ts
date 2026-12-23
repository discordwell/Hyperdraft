// What moves of Gloves' own rule, his pack bites whoever bled, even him (the owner, 2026-12-21: "I want to make the mechanic
// something that a human will infer, without text, simply from how the visual elements work"). The water tells it: a cloud
// of blood hangs round whoever has bled, and round whoever will by the orders; each Silky's nose goes to it as an order
// makes it, its strike runs there, to him as well as to her, and with both waters clean it only swims in a ring. When his
// own blood is too much for them the water goes red, and stays so. State and motion only, as boss.ts is; who bleeds and who
// is bitten comes from fate.ts, and what it looks like is skin-gloves.ts's.

import type { Board } from "./board.ts";
import type { Fate, Goes } from "./fate.ts";
import type { Pt, Way } from "./measure.ts";
import { TAU, clamp, lerp, smooth, swimway } from "./measure.ts";
import type { Actor, Moving, Scene } from "./scene.ts";
import { follow } from "./scene.ts";
import { homes } from "./stand.ts";

/** One of his pack: how far it goes for her, for him, and for nobody, 0 to 1 each. `way`: its strike at him; `surge`: how far along that a blow is, or -1. `lap`: where on its ring it swims. */
export type Nose = Moving & { her: number; him: number; ring: number; way: Way | null; surge: number; lap: number };
export type PackNow = Moving & {
  /** The cloud round her and the one round him: 1 where that one has bled, less where it only will. */
  her: number;
  him: number;
  /** Who has bled in the turn that plays, as far as it has been told. */
  readonly told: { her: boolean; him: boolean };
  /** How red all the water is. */
  red: number;
  /** When his cloud burst. */
  burst: number;
  /** How near his health is to where his pack goes mad, 0 to 1: they come in round him as it falls. */
  near: number;
  readonly noses: Map<number, Nose>;
};
export const newPack = (): PackNow => ({ v: {}, her: 0, him: 0, told: { her: false, him: false }, red: 0, burst: -9, near: 0, noses: new Map() });

type Blood = Extract<Fate, { readonly word: "blood" }>;
export const bloodOf = (b: Pick<Board, "hunter">): Blood | null => (b.hunter?.fate?.word === "blood" ? b.hunter.fate : null);
const NOBODY: Goes = { her: false, him: null };
/** Whom a kin goes for by his rule; null for one that is no Silky of his, or does not strike. */
export function goesFor(b: Pick<Board, "hunter" | "kin">, uid: number): Goes | null {
  const blood = bloodOf(b);
  const does = b.kin.find((k) => k.uid === uid)?.does;
  return blood === null || (does !== "strike" && does !== "hidden") ? null : (blood.pack.get(uid) ?? NOBODY);
}

/** How wide a cloud there is of one that has bled so much, or that only will. */
const SOON = 0.62;
/** The ring one swims while it smells nothing: how wide and how high, off its place. */
export const RING = { x: 58, y: 23 } as const;

/** Where the `i`th of his pack has its teeth in him: along his belly, each beside the one before it. */
export const biteAt = (H: Pick<Actor, "x" | "y" | "w" | "h">, i: number): Pt => ({ x: H.x + H.w * (0.02 + 0.13 * ((i % 4) - 0.6)), y: H.y + H.h * (0.17 - 0.03 * (i % 2)) });

/** The way one goes for him: up out of its place and round to his side. */
function wayTo(S: Pt, E: Pt): Way {
  const d = Math.hypot(E.x - S.x, E.y - S.y);
  return swimway(S, { x: S.x + 0.42 * d, y: S.y + 6 }, { x: E.x + 0.1 * d, y: E.y + 0.5 * d }, E, 24);
}

/** With nothing being told, it is what the board says. */
export function keepPack(now: PackNow): void {
  Object.assign(now.told, { her: false, him: false });
}

export function stepPack(s: Scene, dt: number): void {
  const { board: b, boss: { pack: now } } = s;
  const blood = bloodOf(b);
  if (blood === null) return;
  const H = s.actor(b.hunter!.fig);
  const over = H === undefined || H.gone || s.past.dead.has(H.id);
  const red = clamp(H?.count?.n ?? 0);
  const cloud = (who: "her" | "him"): number => (blood.bled[who] > 0 || now.told[who] ? 1 : blood.will[who] > 0 && !over ? SOON : 0) * (1 - red);
  follow(now, "her", cloud("her"), now.told.her ? 9 : 5, dt);
  follow(now, "him", over ? 0 : cloud("him"), now.told.him ? 9 : 5, dt);
  // Once it is red it stays red, whoever goes down in it.
  follow(now, "red", red, 2.6, dt);
  const hp = b.playing ? b.hunter!.hp : Math.min(b.hunter!.hp, b.hunter!.after);
  follow(now, "near", blood.at === null ? 1 : clamp((b.hunter!.max - hp) / Math.max(1, b.hunter!.max - blood.at)), 3, dt);
  const at = homes(b, s.m);
  let i = 0;
  for (const k of b.kin) {
    const goes = goesFor(b, k.uid);
    let q = now.noses.get(k.uid);
    if (goes === null || k.dies !== null && k.dies !== "hunt" || s.past.dead.has(k.fig)) {
      if (q !== undefined) for (const key of ["her", "him", "ring"] as const) follow(q, key, 0, 12, dt);
      continue;
    }
    if (q === undefined) now.noses.set(k.uid, (q = { v: {}, her: 0, him: 0, ring: 0, way: null, surge: -1, lap: 1.9 + 2.1 * i }));
    const done = s.past.struck.has(k.uid);
    follow(q, "her", goes.her && !done ? 1 : 0, 9, dt);
    follow(q, "him", goes.him !== null && !done && !over ? 1 : 0, 9, dt);
    follow(q, "ring", !goes.her && goes.him === null && !done ? 1 : 0, 7, dt);
    if (!s.calm) q.lap = (q.lap + dt * 1.15) % TAU;
    const home = at.get(k.uid);
    if (home !== undefined && H !== undefined) q.way = wayTo({ x: home.x + 34, y: home.y - 22 }, biteAt({ x: H.goal.x, y: H.goal.y, w: H.w, h: H.h }, i));
    i++;
  }
  for (const uid of [...now.noses.keys()]) if (!b.kin.some((k) => k.uid === uid)) now.noses.delete(uid);
}

/** How one of his pack stands as it is about to go: which way its nose is, and where it swims while it goes for nobody. `half`: with both to go for, every other one of them faces him. */
export function noseOf(s: Scene, uid: number): { readonly x: number; readonly y: number; readonly f: number; readonly rot: number | null; readonly tense: number } | null {
  const goes = goesFor(s.board, uid);
  const q = s.boss.pack.noses.get(uid);
  if (goes === null || q === undefined) return null;
  if (!goes.her && goes.him === null) {
    // It comes round toward the eye and away from it as it turns at each end.
    const on = s.calm ? 0 : 1;
    return { x: on * RING.x * Math.cos(q.lap), y: on * RING.y * Math.sin(q.lap), f: s.calm ? -1 : clamp(-1.7 * Math.sin(q.lap), -1, 1), rot: 0, tense: 0 };
  }
  const i = [...s.boss.pack.noses.keys()].indexOf(uid);
  if (goes.him === null || (goes.her && i % 2 === 0)) return { x: 0, y: 0, f: -1, rot: null, tense: 1 };
  const to = q.way?.pts.at(-1);
  const from = q.way?.pts[0];
  return { x: 0, y: 0, f: 1, rot: to === undefined || from === undefined ? -0.6 : clamp(Math.atan2(to.y - from.y, to.x - from.x), -0.9, 0.5) * 0.8, tense: 1 };
}

/** Those of his that are not here yet and have smelled it: where each is, how far round him, on a circle that closes as his health falls. */
export function shadows(s: Scene): readonly (Pt & { readonly f: number; readonly k: number; readonly rot: number })[] {
  const { board: b, boss: { pack: now }, clock } = s;
  const H = b.hunter === null ? undefined : s.actor(b.hunter.fig);
  if (H === undefined || H.gone) return [];
  const near = smooth(0, 1, now.near);
  const [rx, ry] = [lerp(560, 292, near), lerp(150, 104, near)];
  return [0, 1].map((i) => {
    const a = (s.calm ? 0.4 : clock * lerp(0.3, 0.62, near)) + i * Math.PI + 2.3;
    return { x: H.goal.x + rx * Math.cos(a), y: H.goal.y + 10 + ry * Math.sin(a), f: clamp(-2.2 * Math.sin(a), -1, 1), k: (0.72 + 0.2 * Math.sin(a)) * lerp(0.85, 1.12, near), rot: 0.1 * Math.cos(a) };
  });
}
