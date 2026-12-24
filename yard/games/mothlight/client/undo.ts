// What Undo takes back. In a fight a play that showed nothing hidden; between two fights all that was chosen at a stop,
// until Pip sails for the next one, on the chart too.
//
// The owner, 2026-12-24, for every roguelike: "I would like undo to be *much* more generous in regular mode [...] It should
// also let you undo shopping decisions and choices when you haven't moved on yet". On Hard a choice stands that showed what
// nobody could know before it: the next prizes, a new coast, or who waits ahead by a brighter lantern.

import type { Action, EventBlock, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { played } from "./played.ts";
import { roadView } from "./road/view.ts";

export function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

// A foe's next move and who comes when one falls are fixed and shown, so neither tells anything new: a play that turns a
// foe's move can be taken back.
const PLAYS: ReadonlySet<Action["t"]> = new Set(["play", "chooseCard", "doneChoosing"]);
/** What moves the run on: a course, a turn's end, the fight a stop holds. */
const ON: ReadonlySet<Action["t"]> = new Set(["travel", "follow", "walkBeat", "endTurn"]);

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

/** What a state shows that was dealt or drawn: the prizes to choose from, who waits ahead, and what the dark water holds. */
function shown(state: GameState): string[] {
  const { foes, dark } = roadView(played(state), state), { act } = state.run;
  const prizes = state.screen.screen === "reward" ? state.screen.queue.flatMap((c) => c.options.map((o) => JSON.stringify(o))) : [];
  return [`act ${act}`, ...prizes, ...[...Object.keys(foes), ...Object.keys(dark)].map((stop) => `${act} ${stop}`)];
}

/** Whether a step at a stop showed what nobody could know before it: prizes, a coast, or more of it by a brighter lantern. */
function told(before: GameState, after: GameState): boolean {
  if (before.screen.screen === "reward" && before.screen.opening === true && after.screen.screen !== "reward") return true;
  const known = new Set(shown(before));
  return shown(after).some((x) => !known.has(x));
}

/** What a step was taken from and led to, by its log: the shell asks about a step by its action and its log alone. */
const steps = new WeakMap<readonly EventBlock[], { readonly before: GameState; readonly after: GameState }>();
export const stepped = (log: readonly EventBlock[], before: GameState, after: GameState): void => void steps.set(log, { before, after });

export function undoable(action: Action, log: readonly EventBlock[]): boolean {
  if (ON.has(action.t) || walk(log, reveals)) return false;
  const step = steps.get(log);
  if (step === undefined || step.before.screen.screen === "encounter") return PLAYS.has(action.t);
  return step.before.run.difficulty !== "hard" || !told(step.before, step.after);
}
