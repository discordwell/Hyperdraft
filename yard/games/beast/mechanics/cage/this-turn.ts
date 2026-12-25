// What a card of his turned round for the whole of this turn (2026-12-24): who hears the noise of his cards (Louder!, Wall of
// Sound), and who leaves him alone (Cardboard Box). Read wherever a noise lands and wherever a hit is sized, so what a sign
// shows before the turn's end is what comes. This file loads only types.ts, so the rules, the port and the things may all read it.

import type { CageState } from "../types.ts";
import { key } from "../types.ts";

/** Wall of Sound is up: his cards' noise stays out of the cage. */
const walled = (s: CageState): boolean => (s.fam?.volume?.wall ?? 0) > 0;

/** Whether a thing hears the noise of his cards now, `caged` where it stands in the cage: Louder!'s one alone, and nothing behind Wall of Sound. */
export const hearsCards = (s: CageState, uid: number, caged: boolean): boolean => (s.ear === undefined || s.ear === uid) && !(caged && walled(s));

/** Whether anything on this side of the bars, loose or `inside`, hears it at all: what eats noise there has something to eat. */
export const sideHears = (s: CageState, inside: boolean): boolean => (s.ear === undefined ? !(inside && walled(s)) : s.inCage.includes(s.ear) === inside);

/** Whether those asleep in the cage hear it (`CageState.stored`): no card is aimed at one of them. */
export const sleepersHear = (s: CageState): boolean => s.ear === undefined && !walled(s);

/** Whether a thing does not hit him this turn: Cardboard Box is played, and no card of his has frightened it. */
export const leavesAlone = (s: CageState | undefined, uid: number): boolean => s?.leftAlone === true && s.fam?.turn?.scared[key(uid)] === undefined;

/** What `read` says of a turn to come, in which a thing left out of Cardboard Box's turn hits him as it would. */
export function inTurnsToCome<T>(s: CageState | undefined, read: () => T): T {
  if (s?.leftAlone !== true) return read();
  s.leftAlone = false;
  try {
    return read();
  } finally {
    s.leftAlone = true;
  }
}
