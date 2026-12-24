// A run log built after the fact from a run's start and its action keys: the text game's sessions, which keep each
// key but no recorder, and a save from before the recorder (the client's journal keeps each committed action's key).
// The keys are replayed through this build to put in the hashes and the footer's summary, so the log is the one a
// recorder would have written, less what only a live recorder sees (times, undos, look-ups) unless given.

import type { Game, GameState } from "@yard/core";
import { contentHash, gameForRun, legalAction, newRun, step } from "@yard/core";
import type { Look, RunLog, RunLogAction, RunLogHeader, RunLogLine } from "./format.ts";
import { assembleLog } from "./format.ts";
import { stateHash } from "./hash.ts";
import type { RecorderStart, RecorderState } from "./recorder.ts";
import { RunRecorder } from "./recorder.ts";
import { replayRunLog, setupOf } from "./replay.ts";

/** One action as a caller kept it: its key, and what a live recorder would have kept beside it, when known. */
export type KeptAction = { readonly key: string; readonly ms?: number; readonly undo?: readonly string[]; readonly look?: readonly Look[] };

export type Built =
  /** `recorder`: the recorder that wrote it, which a client resumes to record the rest of the run live. */
  | { readonly ok: true; readonly log: RunLog; readonly state: GameState; readonly recorder: RunRecorder }
  /** `at`: the action (from 1) whose key this build does not take there. */
  | { readonly ok: false; readonly reason: string; readonly at: number };

export type BuildEnd = {
  /** Write the footer though the run is not over: the run was abandoned. */
  readonly abandoned?: boolean;
  readonly endedAt?: string | null;
};

/**
 * Replays `actions` from `init.setup` and writes them as a log; the footer when the run is over or `end.abandoned`.
 * The run plays `base` under the tuning the setup names (core gameForRun).
 */
export function runLogFromActions(base: Game, init: RecorderStart, source: RunLogHeader["source"], actions: readonly KeptAction[], end: BuildEnd = {}): Built {
  let state = newRun(base, setupOf(init.setup));
  const game = gameForRun(base, state.run);
  const rec = RunRecorder.start(game, { ...init, source }, state, null);
  for (const [i, a] of actions.entries()) {
    const legal = legalAction(game, state, a.key);
    if (legal === null) return { ok: false, reason: `${a.key} is not legal there`, at: i + 1 };
    const r = step(game, state, legal.action);
    if (!r.ok) return { ok: false, reason: `${a.key} was rejected (${r.rejected.reason})`, at: i + 1 };
    rec.commit(a.key, legal.action, r.events, r.state, false);
    state = r.state;
  }
  if (state.screen.screen === "over" || end.abandoned === true) rec.finish(state, end.endedAt ?? null);
  const lines = rec.allLines();
  const header = lines[0] as RunLogHeader;
  const acts = lines.filter((l): l is RunLogAction => l.t === "act").map((l, i) => withKept(l, actions[i]!));
  const footer = lines.find((l) => l.t === "end") ?? null;
  return { ok: true, log: { header, actions: acts, footer }, state, recorder: rec };
}

function withKept(l: RunLogAction, a: KeptAction): RunLogAction {
  return {
    ...l,
    ...(a.ms === undefined ? {} : { ms: a.ms }),
    ...(a.undo === undefined || a.undo.length === 0 ? {} : { undo: a.undo }),
    ...(a.look === undefined || a.look.length === 0 ? {} : { look: a.look }),
  };
}

/**
 * A save as the client keeps it (its localStorage slot): the state, the journal of committed actions, and the run's
 * record when the client recorded it (`rec`, a RunRecorder's snapshot).
 */
export type SavedRun = { readonly state: GameState; readonly journal: readonly { readonly key: string }[]; readonly rec?: RecorderState };

export type FromSave =
  | { readonly ok: true; readonly log: RunLog; readonly matches: true; readonly from: "record" | "journal" }
  | { readonly ok: false; readonly reason: string; readonly at: number | null };

/**
 * A run log from a client save. A save with its record (`rec`) is read as recorded, with its times, undos and
 * look-ups, and a run still in play gets no footer (ux look, 2026-12-06, defect 8: the record was ignored, so all of
 * that was lost and a run in play read as abandoned). A save from before the recorder (BRIEF 5.13: runs played before
 * it can be read) is rebuilt from the saved state's seed, difficulty and cold open and the journal's keys. Either is
 * refused unless its replay ends in the saved state exactly (same hash): a save whose content or schema this build
 * does not have is refused before that. A rebuilt run that is not over gets no footer, or an "abandoned" one with
 * `end.abandoned`.
 */
export function runLogFromSave(base: Game, save: SavedRun, ids: Pick<RecorderStart, "runId" | "playerId" | "commit">, end: BuildEnd = {}): FromSave {
  const run = save.state.run;
  // A save of a tuning this build does not have (the first game's extra loose since 2026-12-08) is refused, never thrown.
  let game: Game;
  try {
    game = gameForRun(base, run);
  } catch (e) {
    return { ok: false, reason: `it was played on the tuning ${JSON.stringify(run.tuning)}, which this build does not have (${e instanceof Error ? e.message : String(e)})`, at: null };
  }
  const have = contentHash(game.content);
  if (save.state.contentHash !== have) return { ok: false, reason: `the save's content hash is ${save.state.contentHash}, this build's is ${have}`, at: null };
  if (save.rec !== undefined) {
    let log: RunLog;
    try {
      log = assembleLog(RunRecorder.resume(game, save.rec).allLines());
    } catch (e) {
      return { ok: false, reason: `its record is broken (${e instanceof Error ? e.message : String(e)})`, at: null };
    }
    const r = replayRunLog(game, log, { events: false });
    if (!r.ok) return { ok: false, reason: r.refusal.reason, at: r.refusal.at };
    if (stateHash(r.state) !== stateHash(save.state)) return { ok: false, reason: "its record replayed does not end in the saved state", at: null };
    return { ok: true, log, matches: true, from: "record" };
  }
  const init: RecorderStart = {
    ...ids,
    who: { kind: "human" },
    startedAt: null,
    setup: { seed: run.seed, difficulty: run.difficulty, coldOpen: run.coldOpen, ...(run.deal === undefined ? {} : { deal: run.deal }), ...(run.tuning === undefined ? {} : { tuning: run.tuning }) },
  };
  const built = runLogFromActions(game, init, "save", save.journal.map((e) => ({ key: e.key })), end);
  if (!built.ok) return { ok: false, reason: built.reason, at: built.at };
  if (stateHash(built.state) !== stateHash(save.state)) return { ok: false, reason: "the journal's actions replayed from the seed do not end in the saved state", at: null };
  return { ok: true, log: built.log, matches: true, from: "journal" };
}

/** Every line of a log, in order. */
export function linesOf(log: RunLog): RunLogLine[] {
  return [log.header, ...log.actions, ...(log.footer === null ? [] : [log.footer])];
}
