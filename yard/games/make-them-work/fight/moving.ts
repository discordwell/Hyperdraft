// Who can be relocated, what it costs, and what is said of it: for the page (seat.tsx) and for whoever plays by a command line (packages/players/src/work).

import { type Fight, HOME, type Man, type Side, clone, feeTo, seat } from "./rules.ts";

/** Somebody held over a place of their row: null outside it, but for the way home. */
export type Moves = { readonly id: number; readonly side: Side; readonly to: number | typeof HOME | null };
/** The row with whoever is held on the place they are held over, and nothing paid. Whoever is on the way home stands in it still. */
export function there(f: Fight, held: Moves): Fight {
  const x = clone(f);
  if (typeof held.to === "number") seat(x, held.id, held.to);
  return x;
}
/** Whether letting go now would do anything, if it is paid for. */
export const goes = (f: Fight, { id, side, to }: Moves): boolean => to !== null && (to === HOME || rowOf(f, side)[to]?.id !== id);

export const rowOf = (f: Fight, side: Side): readonly Man[] => (side === 0 ? f.crew : f.room);
/** Whether whoever pulls at them is answered: there is anywhere to go. */
export const pullsAt = (f: Fight, side: Side): boolean => rowOf(f, side).length > 1;
/** Whether they can be picked up. Whoever sits at the top of a building stays where he is, and is said to (a player by hand pulled at one, 2026-12-29). */
export const canSeat = (f: Fight, side: Side, m: Man): boolean => pullsAt(f, side) && !stays(side, m);
export const stays = (side: Side, m: Man): boolean => side === 1 && m.top === true;
export const BOSS_STAYS = "The boss can't be relocated.";
/** Whether it can be paid. */
export const affords = (f: Fight, to: Moves["to"] = null): boolean => f.energy >= feeTo(f, to);
