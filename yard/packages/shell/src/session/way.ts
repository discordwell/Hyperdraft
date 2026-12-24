// The way back: the moments a run can be taken back to, the steps between them, and where it ends (the owner, 2026-12-24:
// "I would like undo to be *much* more generous in regular mode, basically all the way up to the last act boss! It should
// also let you undo shopping decisions and choices when you haven't moved on yet"). Pure: what a moment holds is the
// session's.
//
// On Regular one goes back over draws, the foes' turns, whole fights, stops and a lost run, to the moment after the last
// act's boss fell. On Hard as far as the game itself lets both difficulties go (`Engine.undoable`): over what showed
// nothing that could not be known. The steps ahead of where one went back to stay until something else is done.

import type { ActionKey, Difficulty } from "../engine.ts";

/**
 * A step on the way. `undoable`: the game lets it be taken back on either difficulty. `act`: it won the last fight of an act,
 * or the run. `fight`: a fight began or ended with it. `stop`: a fight or a stop begins with the moment it leads to. `over`:
 * the keys of a stretch this build plays otherwise than the one it was played on, `key` the first of them: only the moments
 * at its two ends are known, and it is gone over in one, back and forward.
 */
export type Taken = { readonly key: ActionKey; readonly undoable: boolean; readonly act: boolean; readonly fight: boolean; readonly stop?: boolean; readonly over?: readonly ActionKey[] };

/** Every key the steps stand for. */
export const keysOf = (steps: readonly Taken[]): ActionKey[] => steps.flatMap((s) => s.over ?? [s.key]);

/**
 * Where a way begins: with the run, at a step that settled what was before it (`settles`), where a newer build could keep no
 * more of it ("changed"), or nobody knows why there, as in a save of before it was kept (null).
 */
export type Begins = "run" | "later" | "changed" | null;

/**
 * `moments` from the oldest one can go back to; `steps[i]` leads from `moments[i]` to the next; one stands at `moments[at]`,
 * and what lies past it is the way forward again. `turn`: the turn held whole (game.ts `Slice.holds`) and the moment it began.
 */
export type Way<M> = { readonly moments: readonly M[]; readonly steps: readonly Taken[]; readonly at: number; readonly turn: { readonly name: string; readonly from: number } | null; readonly begins: Begins };

/** Whether a step ends the way back: nothing before the moment it leads to can be reached by UNDO. */
export const settles = (step: Pick<Taken, "undoable" | "act">, difficulty: Difficulty): boolean => (difficulty === "regular" ? step.act : !step.undoable);

/** A way that begins here. */
export const wayFrom = <M>(moment: M, begins: Begins = "run"): Way<M> => ({ moments: [moment], steps: [], at: 0, turn: null, begins });

/** The oldest moment UNDO reaches from where one stands. A turn held whole keeps older ones, which only the whole turn goes back to. */
export const floorOf = (way: Way<unknown>, difficulty: Difficulty): number => way.steps.slice(0, way.at).findLastIndex((s) => settles(s, difficulty)) + 1;

/** Where the way UNDO goes back over begins. */
export const beginsAt = (way: Way<unknown>, difficulty: Difficulty): Begins => (floorOf(way, difficulty) > 0 ? "later" : way.begins);

/** The way with nothing in it that no press reaches any more. */
function trimmed<M>(way: Way<M>, difficulty: Difficulty): Way<M> {
  const floor = floorOf(way, difficulty);
  // An act's boss beaten is behind the turn held whole too.
  const turn = way.turn !== null && difficulty === "regular" && way.turn.from < floor ? null : way.turn;
  const from = Math.min(floor, turn?.from ?? floor);
  return from === 0 && turn === way.turn ? way : { moments: way.moments.slice(from), steps: way.steps.slice(from), at: way.at - from, turn: turn === null ? null : { ...turn, from: turn.from - from }, begins: from > 0 ? "later" : way.begins };
}

/** The turn of this name is held whole from here on, or none: what was kept for another alone goes. */
export function holding<M>(way: Way<M>, name: string | null, difficulty: Difficulty): Way<M> {
  if (name === (way.turn?.name ?? null)) return way;
  return trimmed({ ...way, turn: name === null ? null : { name, from: floorOf(way, "hard") } }, difficulty);
}

/** Whether a step taken where one stands is the one gone back over last. */
export const isAgain = (way: Way<unknown>, key: ActionKey): boolean => way.steps[way.at]?.key === key && way.steps[way.at]?.over === undefined;

/** The way once a step was taken to `moment`. The step one had gone back over, taken again, leaves the rest of the way forward. */
export function stepped<M>(way: Way<M>, step: Taken, moment: M, difficulty: Difficulty): Way<M> {
  const again = isAgain(way, step.key);
  const rest = way.at + (again ? 1 : 0);
  return trimmed({ ...way, moments: [...way.moments.slice(0, way.at + 1), moment, ...(again ? way.moments.slice(rest + 1) : [])], steps: [...way.steps.slice(0, way.at), step, ...(again ? way.steps.slice(rest) : [])], at: way.at + 1 }, difficulty);
}
