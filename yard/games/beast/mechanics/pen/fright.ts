// Fright, panic and the push (synthesis 2.1, 2.3, 2.4; promises 24 and 25): the pen's arithmetic of a thing, pure.
// Owned by the T4 unit "press". The signatures are the architect's; the unit fills the bodies and keeps the exports.

import { mulBps } from "../../../../packages/core/src/index.ts";
import type { PenState, PenTuning, PressPort, ThingView } from "../types.ts";
import { key } from "../types.ts";

/**
 * Frighten one thing by `n` (already sized: Jumpy and Megaphone are the caller's). Its nerve left falls through
 * `port.loseNerve`, at most to 0, and what runs past it is added to `pen.past` (panic), whatever `t.panic` says: the
 * push reads panic only when it is on. A held thing and the Porter are never frightened (10.4), so each takes nothing
 * here, whoever calls. Returns the Fright that landed, nerve and panic together.
 */
export function frighten(pen: PenState, port: PressPort, uid: number, n: number, t: PenTuning): number {
  if (n <= 0 || pen.inside.includes(uid)) return 0;
  const thing = port.things().find((x) => x.uid === uid);
  if (thing === undefined || thing.porter) return 0;
  const past = n - port.loseNerve(uid, n);
  if (past > 0) {
    pen.past[key(uid)] = panicOf(pen, uid) + past;
    // Told, with the push it adds (T5 r2, S3 and L3: only the part down to the nerve was ever told).
    port.emit("panicked", past, uid);
  }
  return n;
}

/** A thing's panic: its Fright past its nerve (0 for one at or under it). */
export function panicOf(pen: PenState, uid: number): number {
  return pen.past[key(uid)] ?? 0;
}

/**
 * What a thing in the pen pushes the bars with (2.3): its strain at `t.strainBps`, plus its panic when `t.panic` is
 * "on", less what it took of the prize when `t.prize` is "not-pushed"; never below 0. The prize comes off the strain
 * and not the panic, as sim.py's `push` has it: a thing the pot brought in was under its nerve, so it has no panic.
 */
export function pushOf(pen: PenState, thing: ThingView, t: PenTuning): number {
  const took = t.prize === "not-pushed" ? (pen.took[key(thing.uid)] ?? 0) : 0;
  const panic = t.panic === "on" ? panicOf(pen, thing.uid) : 0;
  return Math.max(0, mulBps(thing.strain, t.strainBps) - took) + panic;
}

/** What everything in the pen pushes with, together: what the bars must meet at the press. Things not in the pen push nothing. */
export function pushInside(pen: PenState, things: readonly ThingView[], t: PenTuning): number {
  return things.reduce((sum, x) => sum + (pen.inside.includes(x.uid) ? pushOf(pen, x, t) : 0), 0);
}

/** Whether a thing is Shaken (2.1): its Fright at `t.shakenAt` of its nerve or more. The Porter has no nerve and is never Shaken. */
export function shaken(thing: ThingView, t: PenTuning): boolean {
  return !thing.porter && thing.fright * 10000 >= t.shakenAt * thing.nerve;
}
