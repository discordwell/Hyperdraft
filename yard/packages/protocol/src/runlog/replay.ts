// Replaying a run log through this build (BRIEF 5.13): the run's start, then each action's key looked up among the
// legal actions (core legalAction) and stepped, every carried hash checked. A log this build cannot rebuild is refused
// with the reason and the build that would rebuild it; a log it can is the whole record: at each step the state, the
// observation, the legal actions and the events.

import type { Action, CardId, CaseId, EventBlock, FlagId, Game, GameState, RelicId } from "@yard/core";
import { SCHEMA, contentHash, gameForRun, legalAction, newRun, seed, step } from "@yard/core";
import type { Build, RunLog, RunLogAction, RunLogSetup } from "./format.ts";
import { stateHash } from "./hash.ts";

/** The build this process is: its content's hashes and schema, and the commit its caller names. */
export function buildOf(game: Game, commit: string | null): Build {
  const tuning = (game.content as { readonly tuning?: unknown }).tuning;
  return { commit, contentHash: contentHash(game.content), schema: SCHEMA, tuning: tuning === undefined ? null : stateHash(tuning) };
}

/** core's RunSetup for a log's setup. */
export function setupOf(s: RunLogSetup) {
  return {
    seed: seed(s.seed),
    difficulty: s.difficulty,
    coldOpen: s.coldOpen as CaseId,
    ...(s.deal === undefined ? {} : { deal: s.deal }),
    ...(s.tuning === undefined ? {} : { tuning: s.tuning }),
    ...(s.byHand === undefined ? {} : { byHand: s.byHand }),
    ...(s.deck === undefined ? {} : { deck: s.deck.map((c) => ({ card: c.card as CardId, upgraded: c.upgraded })) }),
    ...(s.hp === undefined ? {} : { hp: s.hp }),
    ...(s.gold === undefined ? {} : { gold: s.gold }),
    ...(s.relics === undefined ? {} : { relics: s.relics as readonly RelicId[] }),
    ...(s.flags === undefined ? {} : { flags: s.flags as readonly FlagId[] }),
  };
}

/** Why a log was refused: what did not match, at which action (null before the first), and the build that wrote it. */
export type Refusal = { readonly reason: string; readonly at: number | null; readonly wants: Build; readonly have: Build };

const buildName = (b: Build): string => `${b.commit ?? "an unknown commit"} (content ${b.contentHash}, schema ${b.schema})`;

/** The refusal as one line a person reads: what failed and which build replays the log. */
export function refusalText(r: Refusal): string {
  const where = r.at === null ? "" : ` at action ${r.at}`;
  const how = r.wants.commit === null ? "the build whose content hash it names" : `commit ${r.wants.commit.replace(/-dirty$/, "")}${r.wants.commit.endsWith("-dirty") ? " (it was built with uncommitted changes, so a replay may still differ)" : ""}`;
  return `refused${where}: ${r.reason}. Written by ${buildName(r.wants)}; this is ${buildName(r.have)}. Replay it with ${how}.`;
}

/** One replayed step: the state before, the action as the log keyed it, its events, the state after. */
export type ReplayStep = {
  readonly entry: RunLogAction;
  readonly before: GameState;
  readonly action: Action;
  readonly events: readonly EventBlock[];
  readonly after: GameState;
};

export type ReplayOptions = {
  /** This build's commit, named in a refusal. */
  readonly commit?: string | null;
  /** Build each step's events (default true); a check that needs only the hashes turns them off. */
  readonly events?: boolean;
  /** Sees each step once it is checked against any hash it carries. */
  readonly onStep?: (s: ReplayStep) => void;
  /** Sees the start state, once the header's checks pass. */
  readonly onStart?: (state: GameState) => void;
};

export type Replayed =
  | { readonly ok: true; readonly state: GameState; readonly start: GameState }
  | { readonly ok: false; readonly refusal: Refusal };

/**
 * Replays `log` through `base` under the tuning its setup names (core gameForRun). Refuses, before the first action, a
 * log of another game, tuning, schema or content, or whose start state differs; then at the first action that is not
 * legal or whose carried hash differs; then a footer whose hash differs. `onStep` may have seen steps before a later
 * refusal: a caller that keeps what it saw keeps it only when the result is ok.
 */
export function replayRunLog(base: Game, log: RunLog, opts: ReplayOptions = {}): Replayed {
  const h = log.header;
  let game: Game;
  try {
    game = gameForRun(base, h.setup);
  } catch (e) {
    const have = buildOf(base, opts.commit ?? null);
    return { ok: false, refusal: { reason: `this build cannot play its tuning (${e instanceof Error ? e.message : String(e)})`, at: null, wants: h.build, have } };
  }
  const have = buildOf(game, opts.commit ?? null);
  const refuse = (reason: string, at: number | null): Replayed => ({ ok: false, refusal: { reason, at, wants: h.build, have } });
  if (h.game !== game.content.name) return refuse(`it is a run of ${h.game}, not ${game.content.name}`, null);
  if (h.build.schema !== have.schema) return refuse(`its state schema is ${h.build.schema}, this build's is ${have.schema}`, null);
  if (h.build.contentHash !== have.contentHash) return refuse(`its content hash is ${h.build.contentHash}, this build's is ${have.contentHash}`, null);
  let state: GameState;
  try {
    state = newRun(game, setupOf(h.setup));
  } catch (e) {
    return refuse(`this build cannot start its run (${e instanceof Error ? e.message : String(e)})`, null);
  }
  if (stateHash(state) !== h.start) return refuse("this build starts the run in another state", null);
  const start = state;
  opts.onStart?.(start);
  const events = opts.events ?? true;
  for (const entry of log.actions) {
    const legal = legalAction(game, state, entry.key);
    if (legal === null) return refuse(`${entry.key} is not legal there`, entry.n);
    const r = step(game, state, legal.action, { events });
    if (!r.ok) return refuse(`${entry.key} was rejected (${r.rejected.reason})`, entry.n);
    if (entry.hash !== undefined && stateHash(r.state) !== entry.hash) return refuse("the state after it differs from the one recorded", entry.n);
    opts.onStep?.({ entry, before: state, action: legal.action, events: r.events, after: r.state });
    state = r.state;
  }
  if (log.footer !== null && stateHash(state) !== log.footer.hash) return refuse("the final state differs from the one recorded", log.footer.n);
  return { ok: true, state, start };
}
