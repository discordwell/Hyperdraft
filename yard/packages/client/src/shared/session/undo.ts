// Undo (SPEC §6.9): a play, an answer, a hand choice or Done is undoable when its events
// revealed nothing: no card out of the unseen pile or into `revealed`, no
// shuffle, no intent, no arrival, no new turn, no end of the encounter or the
// run. Rolls are keyed by what they decide (rule 129), so undoing and redoing
// such a step gives the same result, and undo takes back a misclick and
// nothing a preview did not show.

import type { Action, EventBlock, Game, GameEvent, LogEntry } from "@yard/core";
import { isPlayAct } from "@yard/core";

const UNDOABLE: ReadonlySet<Action["t"]> = new Set(["play", "answer", "chooseCard", "doneChoosing"]);

/** Whether an event shows something that was hidden before it (SPEC §6.4's cut, §6.9's list). */
export function reveals(e: GameEvent): boolean {
  switch (e.e) {
    case "cardMoved":
      return e.from === "unseen" || e.to === "revealed";
    // A move lost shows nothing that was not already on the screen.
    case "intent":
      return !e.hesitate;
    case "shuffled":
    case "arrived":
    case "turnStarted":
    case "encounterEnded":
    case "runEnded":
      return true;
    default:
      return false;
  }
}

function anyEvent(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) {
    if ("block" in x) {
      if (anyEvent(x.children, test)) return true;
    } else if (test(x)) return true;
  }
  return false;
}

/** Reads the engine's raw events, so a hidden roll (an intent the screen does not show) still blocks undo. */
export function isUndoable(game: Game, action: Action, events: readonly EventBlock[]): boolean {
  return (UNDOABLE.has(action.t) || isPlayAct(game, action)) && !anyEvent(events, reveals);
}
