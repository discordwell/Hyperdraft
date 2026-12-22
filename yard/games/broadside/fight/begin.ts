// How a fight begins because of what was done at a roadside stop. The first five are prices, `deaf` and `late` are
// gains. It changes a fresh fight before anything is shown, so what the page draws and foretells is already so.

import { drive, newDrive, norm, r3, RAD } from "./geo.ts";
import { K } from "./numbers.ts";
import { PARTS, tow } from "./plot.ts";
import type { Due, Fight, Foe, Kind } from "./state.ts";
import type { Begin } from "../rules/types.ts";

/** What the fight's rules lend to it. */
export type Beginner = {
  kind(f: { readonly kind: string }): Kind;
  /** A driver of a kind, at a place, as tough as its act makes it. */
  driver(kind: string, x: number, y: number, h: number): Foe;
  /** A late driver takes its place now. */
  enter(s: Fight, d: Due): void;
  /** The drivers choose their courses. */
  plot(s: Fight): void;
};

const MUTE = 15;
/** How much harder they honk at somebody in their lane, the top speed of a cold engine, and the share of its hull a driver has. */
const ANGRY = 1.5;
const COLD = 5;
const READY = 1.25;
const DEAF = 0.5;
const tougher = (f: Foe, by: number): void => void Object.assign(f, { hp: Math.round(f.hp * by), max: Math.round(f.max * by) });
const HERS = newDrive();

const BEGIN: Readonly<Record<Begin, (s: Fight, by: Beginner) => void>> = {
  // One more, behind you, that goes wherever you go.
  tailed: (s, by) => void s.foes.push(by.driver("tailgater", -11.4, s.foes.some((f) => f.x < -5 && f.y > 0) ? -1.6 : 1.6, 0)),
  // In their lane, and they say so. (To begin facing away from them is a gain, measured: it is time to load.)
  wrongWay: (s) => void (s.rules.foeHits *= ANGRY),
  // It never gets fast.
  cold(s) {
    s.me.len = K.SLOW;
    s.plan.len = K.SLOW;
    s.top = COLD;
  },
  // Only a card at the wheel slows her down.
  noBrakes(s) {
    s.me.len = K.TOP;
    s.plan.len = K.TOP;
    s.rules["brakes"] = -1;
  },
  // They have all had one drive already, nobody is late, and they are ready for you.
  seen(s, by) {
    for (const f of [...s.foes, ...s.due]) tougher(f, READY);
    for (const d of s.due) by.enter(s, d);
    s.due = [];
    by.plot(s);
    const chain = s.foes.filter((f) => by.kind(f).chain);
    const [head] = chain;
    if (head) tow(drive(HERS, head.x, head.y, head.h, head.plan.len, head.plan.turn), chain);
    for (const f of s.foes) {
      const b = chain.includes(f) ? PARTS[chain.indexOf(f)]! : drive(HERS, f.x, f.y, f.h, f.plan.len, f.plan.turn);
      const [x, y] = [r3(b.x[b.n]!), r3(b.y[b.n]!)];
      const free = chain.includes(f) || [s.me, ...s.foes].every((o) => o === f || Math.hypot(o.x - x, o.y - y) > 2);
      if (free) [f.x, f.y, f.h, f.len] = [x, y, r3(norm(b.h[b.n]! / RAD)), Math.max(by.kind(f).run[0], f.plan.len)];
      if (by.kind(f).parks) f.open = 1;
    }
  },
  deaf(s) {
    for (const f of [...s.foes, ...s.due]) f.hp = Math.ceil(f.hp * DEAF);
  },
  late: () => undefined,
};

/** Changes a fresh fight by what it begins with, and lets the drivers choose their courses. */
export function begin(s: Fight, begins: readonly Begin[], by: Beginner): void {
  for (const b of begins) BEGIN[b](s, by);
  by.plot(s);
  const late = begins.includes("late");
  if (!late && (s.rules["quiet"] ?? 0) === 0) return;
  for (const f of s.foes) {
    f.mute = MUTE;
    if (late && by.kind(f).wish !== "follow") f.plan = { len: 1, turn: 0 };
  }
}
