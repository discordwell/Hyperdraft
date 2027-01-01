// What she has done in this turn and the last one, as the gods' daemons and their marks go by it (`line/daemons.ts`, `line/marks.ts`;
// docs/yard/only-skating/daemons.md, 2 and 4): how each turn ended, which kinds of trick were in it, what she landed on whom,
// and whether anybody fell. Kept in every fight that is a debt's, and in no other.
//
// Everything here is written anew and never changed in place: a copy of the fight shares what it does not write.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { debtOf } from "../state.ts";
import type { BarRead, Ended, Kind, LineState, Watched } from "../types.ts";
import { KINDS, kindsOn } from "../types.ts";
import { lastTrick } from "./effects.ts";
import { counted } from "./landing.ts";

const NOTHING: Watched = { now: [], before: [], last: null, end: null, fell: false, landed: {}, aimed: [], left: {}, belly: {}, hand: null, taken: false };
/** What is kept of this fight so far. */
export const watchedOf = (s: LineState): Watched => s.watched ?? NOTHING;
/** Whether this fight is a debt's: his own, one under his mark, or the act's boss with him beside. */
const isHis = (es: EncSim): boolean => debtOf(es)?.here != null;
/** Changes what is kept. */
export const keeps = (s: LineState, change: Partial<Watched>): void => void (s.watched = { ...watchedOf(s), ...change });

/** A trick has gone into the line with these symbols. */
export function notesTrick(es: EncSim, s: LineState, put: BarRead): void {
  const { now } = watchedOf(s), fresh = KINDS.filter((k) => put[k] > 0 && !now.includes(k));
  if (isHis(es) && fresh.length > 0) keeps(s, { now: [...now, ...fresh] });
}

/** Somebody has fallen, whatever felled him, and whether he gets up again or not. */
export function notesFall(es: EncSim, s: LineState): void {
  if (isHis(es) && !watchedOf(s).fell) keeps(s, { fell: true });
}

/** So much of a landing has come down on one of them. */
export function notesLanded(es: EncSim, s: LineState, uid: number, n: number): void {
  const { landed } = watchedOf(s);
  if (isHis(es) && n > 0) keeps(s, { landed: { ...landed, [uid]: (landed[uid] ?? 0) + n } });
}

/** A landing is made on this one, and doesn't only run on to him out of another. */
export function notesAimed(es: EncSim, s: LineState, uid: number): void {
  if (isHis(es) && !aimedAt(s, uid)) keeps(s, { aimed: [...(watchedOf(s).aimed ?? []), uid] });
}
/** Whether a landing was made on him this turn. */
export const aimedAt = (s: LineState, uid: number): boolean => watchedOf(s).aimed?.includes(uid) === true;

/** What the last trick of her line is worth, as the line says it. */
export function lastWorth(es: EncSim, s: LineState): number {
  const last = lastTrick(s);
  return last === null ? 0 : Math.round(last.points * counted(es, s, null).times(last));
}

/** Her turn is ending: how, whether that was the one way open to her, and what lies in her line as it does. */
export function notesEnd(es: EncSim, s: LineState, how: Ended, forced: boolean): void {
  if (isHis(es)) keeps(s, { end: { how, forced, worth: lastWorth(es, s), kinds: kindsOn(s.bar) } });
}

/** Her next turn starts: what was this turn's is the last one's. `left`: the turns running each of them has been left alone by then. */
export function turnsOver(es: EncSim, s: LineState, left: Readonly<Record<string, number>>): void {
  if (!isHis(es)) return;
  const { now, end, belly } = watchedOf(s);
  s.watched = { ...NOTHING, before: now, last: end?.how ?? null, left, belly };
}

/** What a deed goes by as things stand in her turn: that she rides on with the line she has now. */
export const asSheRides = (es: EncSim, s: LineState, forced: boolean): NonNullable<Watched["end"]> => ({ how: "ride", forced, worth: lastWorth(es, s), kinds: kindsOn(s.bar) });
/** Whether she has done a kind of trick this turn that she hadn't in the last. */
export const newKind = (s: LineState): boolean => ((w) => w.now.some((k: Kind) => !w.before.includes(k)))(watchedOf(s));
