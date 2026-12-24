// What Undo takes back in a fight (SPEC §6.9), kept from the page (client/engine.tsx) so that the wiki's answer about it is
// played by the rule itself (test/questions/skating.ts).

import type { Action, GameEvent, LogEntry } from "../../../packages/core/src/index.ts";

/** Whether any event of a log, inside its blocks too, is one `test` looks for. */
export function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/**
 * A play or a hand choice is undoable when its events revealed nothing: no card out of the unseen
 * pile or into `revealed`, no shuffle, no intent, no arrival, no new turn, no end of the fight or the run.
 */
const UNDOABLE: ReadonlySet<Action["t"]> = new Set(["play", "chooseCard", "doneChoosing"]);
function reveals(e: GameEvent): boolean {
  switch (e.e) {
    case "cardMoved":
      return e.from === "unseen" || e.to === "revealed";
    case "shuffled":
    case "intent":
    case "arrived":
    case "turnStarted":
    case "encounterEnded":
    case "runEnded":
      return true;
    default:
      return false;
  }
}

/** Whether Undo may take this step back. */
export const undoable = (action: Action, log: readonly LogEntry[]): boolean => UNDOABLE.has(action.t) && !walk(log, reveals);
