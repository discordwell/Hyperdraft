// Undo: which steps he can take back, and what is kept of each until he can no longer.
//
// The owner, 2026-12-24: "I would like undo to be *much* more generous in regular mode, basically all the way up to the
// last act boss! It should also let you undo shopping decisions and choices when you haven't moved on yet"
//
// Rolls are keyed by what they decide (rule 129), so a step taken back and taken again comes out as it did. On REGULAR he
// goes back over anything, draws, the foes' turns, whole cases, days and the case he lost the run in, to where the act's
// last boss fell (`bossFell`). On HARD, and in a lesson, a step must stand that showed him what nobody could know before
// it: with that known he would only be choosing better.
//   In a case (SPEC §6.9) the events say so: a card out of the unseen pile, a shuffle, an intent, an arrival, a new turn.
//   Between two cases chance says so: the step is run again with all that is hidden drawn anew, and what comes out
//   otherwise there was not to be known. No kind of stop is named here, so one added to the game falls under it by itself.
// The day a choice ends shows what it brings, and that does not hold the choice: he has not moved on yet. He has once he
// goes out to a case.

import type { Action, EventBlock, Game, GameEvent, GameState, LogEntry, Observation } from "@yard/core";
import { isPlayAct, lookOffDuty, observe, publicSample, seed, step } from "@yard/core";
import type { Told } from "@yard/content-noir";
import type { Place } from "../app/store.ts";
import type { JournalEntry } from "./journal.ts";
import type { RunEnd } from "./past.ts";
import type { CaseReceipt } from "./receipt.ts";

/** One action he can take back, and the run as it stood before it. */
export type Step = {
  readonly key: string;
  readonly state: GameState;
  readonly obs: Observation;
  /** The state before that one (Session.prior). */
  readonly prior: GameState | null;
  readonly journal: number;
  readonly receipt: CaseReceipt | null;
  readonly told: { readonly told: Told; readonly place: string | null } | null;
  readonly guideAt: number;
  /** The stop it was taken at, a day of the run, and in a case the turn. */
  readonly at: { readonly act: number; readonly day: number; readonly turn: number | null };
  /** The press that took it: what one press did goes back by one. */
  readonly press: number;
  /** What UNDO says it takes back (takes.ts `takenBack`). */
  readonly takes: string;
  /** Where on the page he stood as he took it. */
  readonly place: Place | null;
};

/** A step he went back over: it is there to go forward by again until he does something else. */
export type Ahead = { readonly key: string; readonly press: number; readonly place: Place | null; readonly entry: JournalEntry };

/** Where he has come to by going back or forward: his place on the page, and the count of a run lost that goes on again. */
export type Gone = { readonly place: Place | null; readonly uncounts: RunEnd | null };

/** Whether a step ends the way back on REGULAR: an act's boss fell to it, or the run was won. */
export function bossFell(before: GameState, after: GameState, ended: "won" | "lost" | null): boolean {
  if (before.screen.screen !== "encounter" || ended === "lost") return false;
  return ended === "won" || after.run.act !== before.run.act || (after.screen.screen === "reward" && after.screen.bossClosed);
}

const UNDOABLE: ReadonlySet<Action["t"]> = new Set(["play", "answer", "chooseCard", "chooseStep", "doneChoosing"]);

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

const isDay = (x: LogEntry): boolean => !("block" in x) && x.e === "day";

/** Whether the step turned the day. */
export const turnsDay = (events: readonly LogEntry[]): boolean => anyEvent(events, (e) => e.e === "day");

/** What a step told less what the new day told, its own case included: all that the choice itself did. */
function ofChoice(events: readonly LogEntry[], after: GameState): LogEntry[] {
  let begun = false;
  const less = (entries: readonly LogEntry[]): LogEntry[] =>
    entries.flatMap((x): LogEntry[] => {
      if (begun) return [];
      if (!("block" in x)) return [x];
      if (!x.children.some(isDay)) return [{ ...x, children: less(x.children) }];
      // What the day began of its own is all that follows; days a caller took are followed by what he gave for them.
      begun = after.screen.screen === "encounter";
      return [];
    });
  return less(events);
}

/** How often what is hidden is drawn anew: a choice between two things comes out one way every time once in 256. */
const OTHERS = 8;

/** What a step between two cases told of itself. A day it ended has brought its own leads and callers, or its own case, and those are not read. */
const told = (events: readonly EventBlock[], after: GameState): string => JSON.stringify(turnsDay(events) ? ofChoice(events, after) : events);

/** The places at which two pages are not the same. */
function unlike(a: unknown, b: unknown, at = ""): readonly string[] {
  if (a === b) return [];
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return [at];
  const [x, y] = [a as Readonly<Record<string, unknown>>, b as Readonly<Record<string, unknown>>];
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].flatMap((k) => unlike(x[k], y[k], `${at}.${k}`));
}

/** Whether a step between two cases showed him what nobody could know before it. */
function showed(game: Game, before: GameState, action: Action, after: GameState, events: readonly EventBlock[]): boolean {
  if (after.screen.screen === "over") return true;
  // A case he goes out to. The day's own (the boss's, a late one) waits for him at his door (Session.setOut).
  if (after.screen.screen === "encounter" && !turnsDay(events)) return true;
  const page = observe(game, before);
  const next = observe(game, after);
  // A day off's place can be looked at before the day is taken (the owner, 2026-12-06), and shows then what it shows after.
  if (action.t === "offDuty" && action.what !== "rest" && JSON.stringify(lookOffDuty(game, before, action.what)) === JSON.stringify(next)) return false;
  const others = Array.from({ length: OTHERS }, (_, k) => publicSample(game, before, seed(k + 1)));
  const turned = turnsDay(events);
  // What the page told of a hidden roll before the step was known: a hard case's lead says how hard its first turn hits.
  // Regression (a player, 2026-12-24): with Big Sal's lead on the map no answer to a caller could be taken back.
  const known = new Set(turned ? [] : others.flatMap((other) => unlike(page, observe(game, other))));
  const his = told(events, after);
  return others.some((other) => {
    const r = step(game, other, action);
    return !r.ok || told(r.events, r.state) !== his || (!turned && unlike(next, observe(game, r.state)).some((x) => !known.has(x)));
  });
}

/** Whether a step can be taken back. It reads the engine's raw events, so a hidden roll (an intent the screen does not show) still blocks undo. */
export function isUndoable(game: Game, before: GameState, action: Action, after: GameState, events: readonly EventBlock[]): boolean {
  if (before.screen.screen !== "encounter") return !showed(game, before, action, after, events);
  return (UNDOABLE.has(action.t) || isPlayAct(game, action)) && !anyEvent(events, reveals);
}
