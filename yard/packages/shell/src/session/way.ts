// The way back: the moments a run can be taken back to, the steps between them, and where it ends (the owner, 2026-12-24:
// "I would like undo to be *much* more generous in regular mode, basically all the way up to the last act boss! It should
// also let you undo shopping decisions and choices when you haven't moved on yet"). Pure: what a moment holds is the
// session's.
//
// On Regular one goes back over draws, the foes' turns, whole fights, stops and a lost run, to the moment after the last
// act's boss fell. On Hard as far as the game itself lets both difficulties go (`Engine.undoable`): over what showed
// nothing that could not be known. The steps ahead of where one went back to stay until something else is done.

import type { ActionKey, Difficulty } from "../engine.ts";

/** A step on the way. `undoable`: the game lets it be taken back on either difficulty. `act`: it won the last fight of an act, or the run. `fight`: a fight began or ended with it. */
export type Taken = { readonly key: ActionKey; readonly undoable: boolean; readonly act: boolean; readonly fight: boolean };

/**
 * `moments` from the oldest one can go back to; `steps[i]` leads from `moments[i]` to the next; one stands at `moments[at]`,
 * and what lies past it is the way forward again. `turn`: the turn held whole (game.ts `Slice.holds`) and the moment it began.
 */
export type Way<M> = { readonly moments: readonly M[]; readonly steps: readonly Taken[]; readonly at: number; readonly turn: { readonly name: string; readonly from: number } | null };

/** Whether a step ends the way back: nothing before the moment it leads to can be reached by UNDO. */
export const settles = (step: Pick<Taken, "undoable" | "act">, difficulty: Difficulty): boolean => (difficulty === "regular" ? step.act : !step.undoable);

/** A way that begins here. */
export const wayFrom = <M>(moment: M): Way<M> => ({ moments: [moment], steps: [], at: 0, turn: null });

/** The oldest moment UNDO reaches from where one stands. A turn held whole keeps older ones, which only the whole turn goes back to. */
export const floorOf = (way: Way<unknown>, difficulty: Difficulty): number => way.steps.slice(0, way.at).findLastIndex((s) => settles(s, difficulty)) + 1;

/** The way with nothing in it that no press reaches any more. */
function trimmed<M>(way: Way<M>, difficulty: Difficulty): Way<M> {
  const floor = floorOf(way, difficulty);
  // An act's boss beaten is behind the turn held whole too.
  const turn = way.turn !== null && difficulty === "regular" && way.turn.from < floor ? null : way.turn;
  const from = Math.min(floor, turn?.from ?? floor);
  return from === 0 && turn === way.turn ? way : { moments: way.moments.slice(from), steps: way.steps.slice(from), at: way.at - from, turn: turn === null ? null : { ...turn, from: turn.from - from } };
}

/** The turn of this name is held whole from here on, or none: what was kept for another alone goes. */
export function holding<M>(way: Way<M>, name: string | null, difficulty: Difficulty): Way<M> {
  if (name === (way.turn?.name ?? null)) return way;
  return trimmed({ ...way, turn: name === null ? null : { name, from: floorOf(way, "hard") } }, difficulty);
}

/** The way once a step was taken to `moment`. The step one had gone back over, taken again, leaves the rest of the way forward. */
export function stepped<M>(way: Way<M>, step: Taken, moment: M, difficulty: Difficulty): Way<M> {
  const again = way.steps[way.at]?.key === step.key;
  const rest = way.at + (again ? 1 : 0);
  return trimmed({ ...way, moments: [...way.moments.slice(0, way.at + 1), moment, ...(again ? way.moments.slice(rest + 1) : [])], steps: [...way.steps.slice(0, way.at), step, ...(again ? way.steps.slice(rest) : [])], at: way.at + 1 }, difficulty);
}
