// The way back: the moments a run can be taken back to, the steps between them, and where it ends (the owner, 2026-12-26:
// "honestly being able to undo all the way back to the beginning is kinda degen; IMO for easy mode it should be "when you
// started the fight."", which takes the place of his "up to the last act boss" of 2026-12-24; what he said then of shops
// stands: "It should also let you undo shopping decisions and choices when you haven't moved on yet"). Pure: what a moment
// holds is the session's.
//
// On Regular one goes back over draws, the foes' turns, what a fight paid and a lost run, to where the fight began, or to
// when one came to the shop, the event or the rest one stands at; on the map after it too, until one travels on. On Hard
// as far as the game itself lets both difficulties go (`Engine.undoable`): over what showed nothing that could not be
// known. What goes back on Hard goes back on Regular. Over a wager one goes back on neither (`Engine.stands`). The steps ahead of where
// one went back to stay until something else is done.

import type { ActionKey, Difficulty } from "../engine.ts";

/**
 * A step on the way. `undoable`: the game lets it be taken back on either difficulty. `stands`: on neither (`Engine.stands`). `won`: it won the run. `fight`: a fight
 * began or ended with it. `stop`: a fight or a stop begins with the moment it leads to (stood.ts `stopOf`). `over`:
 * the keys of a stretch this build plays otherwise than the one it was played on, `key` the first of them: only the moments
 * at its two ends are known, and it is gone over in one, back and forward.
 */
export type Taken = { readonly key: ActionKey; readonly undoable: boolean; readonly stands?: boolean; readonly won: boolean; readonly fight: boolean; readonly stop?: boolean; readonly over?: readonly ActionKey[] };

/** Every key the steps stand for. */
export const keysOf = (steps: readonly Taken[]): ActionKey[] => steps.flatMap((s) => s.over ?? [s.key]);

/**
 * Where a way begins: with the run, as a fight or a stop began ("stop"), after a step that stands ("later"), where a newer
 * build could keep no more of it ("changed"), or nobody knows why there, as in a save of before it was kept (null).
 */
export type Begins = "run" | "stop" | "later" | "changed" | null;

/**
 * `moments` from the oldest one can go back to; `steps[i]` leads from `moments[i]` to the next; one stands at `moments[at]`,
 * and what lies past it is the way forward again. `turn`: the turn held whole (game.ts `Slice.holds`) and the moment it began.
 */
export type Way<M> = { readonly moments: readonly M[]; readonly steps: readonly Taken[]; readonly at: number; readonly turn: { readonly name: string; readonly from: number } | null; readonly begins: Begins };

/** A way that begins here. */
export const wayFrom = <M>(moment: M, begins: Begins = "run"): Way<M> => ({ moments: [moment], steps: [], at: 0, turn: null, begins });

/** The oldest moment UNDO reaches from where one stands. A turn held whole keeps older ones, which only the whole turn goes back to. */
export function floorOf(way: Way<unknown>, difficulty: Difficulty): number {
  const after = (is: (s: Taken) => boolean): number => way.steps.slice(0, way.at).findLastIndex(is) + 1;
  const known = after((s) => !s.undoable || s.stands === true);
  return difficulty === "hard" ? known : Math.max(after((s) => s.won || s.stands === true), Math.min(known, after((s) => s.stop === true)));
}

/** Where the way UNDO goes back over begins. */
export function beginsAt(way: Way<unknown>, difficulty: Difficulty): Begins {
  const floor = floorOf(way, difficulty);
  return floor === 0 ? way.begins : difficulty === "regular" && way.steps[floor - 1]!.stop === true ? "stop" : "later";
}

/** The way with nothing in it that no press reaches any more. */
export function trimmed<M>(way: Way<M>, difficulty: Difficulty): Way<M> {
  const floor = floorOf(way, difficulty);
  // A stop that has begun since is not gone back over with the turn held whole either.
  const turn = way.turn !== null && difficulty === "regular" && way.turn.from < floor ? null : way.turn;
  const from = Math.min(floor, turn?.from ?? floor);
  return from === 0 && turn === way.turn ? way : { moments: way.moments.slice(from), steps: way.steps.slice(from), at: way.at - from, turn: turn === null ? null : { ...turn, from: turn.from - from }, begins: from === 0 ? way.begins : from === floor ? beginsAt(way, difficulty) : "later" };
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
