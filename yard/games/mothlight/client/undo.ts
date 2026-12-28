// What Undo takes back. In a fight a play that showed nothing hidden; between two fights all that was chosen at a stop,
// until Pip sails for the next one, on the chart too.
//
// The owner, 2026-12-24, for every roguelike: "I would like undo to be *much* more generous in regular mode [...] It should
// also let you undo shopping decisions and choices when you haven't moved on yet". On Hard a choice stands that showed what
// nobody could know before it: the next prizes, a new coast, or who waits ahead by a brighter lantern.

import type { Action, EventBlock, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { takesBack } from "../../../packages/core/src/index.ts";
import { played } from "./played.ts";

export function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

// A foe's next move and who comes when one falls are fixed and shown, so neither tells anything new: a play that turns a
// foe's move can be taken back.
const PLAYS: ReadonlySet<Action["t"]> = new Set(["play", "mech", "chooseCard", "doneChoosing"]);
function reveals(e: GameEvent): boolean {
  switch (e.e) {
    case "cardMoved":
      return e.from === "unseen" || e.to === "revealed";
    case "shuffled":
    case "turnStarted":
    case "encounterEnded":
    case "runEnded":
      return true;
    default:
      return false;
  }
}

/** What moves the run on: a course, and a turn's end. */
const ON: ReadonlySet<Action["t"]> = new Set(["travel", "follow", "walkBeat", "endTurn"]);

/** `before`: the state the step was taken from. */
export function undoable(action: Action, log: readonly EventBlock[], before: GameState): boolean {
  if (before.screen.screen === "encounter") return PLAYS.has(action.t) && !walk(log, reveals);
  if (before.run.difficulty === "hard") return takesBack(played(before), before, action, log);
  return !ON.has(action.t) && !walk(log, reveals);
}
