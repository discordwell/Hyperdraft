// A play session for a model player (bible part 3 section 4, Tier 2): a run
// played across many separate shell calls, one batch of commands per call,
// with every applied action logged against the state hash before and after
// so a replay from the seed can check each line. Pure: no files here
// (store.ts holds them).

import { legalActions, newRun, observe, seed, step } from "@yard/core";
import type { ActionKey, CaseId, Difficulty, EventBlock, Game, GameState, ScreenKind } from "@yard/core";
import { actionNames, narrate, parseCommand } from "@yard/protocol";
import { stateHash } from "./hash.ts";

export type SessionMeta = {
  readonly schema: 1;
  /** The game's name, for the driver that loads it. */
  readonly game: string;
  readonly seed: number;
  readonly difficulty: Difficulty;
  /** Act 1's cold-open variant (rule 150), named so a replay does not depend on how newRun picks one. */
  readonly coldOpen: CaseId;
  /** The content's hash when the run began; a replay against changed content fails here. */
  readonly contentHash: string;
  /** The hash of the state `newRun` gives: line 1's `before`. */
  readonly start: string;
};

/** Where the player stood when it chose an action. */
export type Where = {
  readonly act: number;
  readonly day: number;
  readonly hp: number;
  readonly screen: ScreenKind;
  /** The encounter's turn, or null off the encounter screen. */
  readonly turn: number | null;
  readonly case: CaseId | null;
};

/** One applied action: a line of log.jsonl. */
export type LogLine = {
  /** From 1, with no gaps. */
  readonly line: number;
  /** As the player typed it. */
  readonly command: string;
  /** The action's name on the screen it was chosen from. */
  readonly action: string;
  /** What replay applies: the canonical key, never the typed command. */
  readonly key: ActionKey;
  readonly before: string;
  readonly after: string;
  readonly at: Where;
  /** The narration the player was shown. */
  readonly happened: readonly string[];
};

/** A command the game refused: a line of rejects.jsonl, kept out of replay and counted as an illegal action. */
export type Rejection = { readonly afterLine: number; readonly command: string; readonly reason: string; readonly at: Where };

export type BatchStop =
  | { readonly stop: "rejected"; readonly index: number; readonly command: string; readonly reason: string }
  /** `index` is the last command applied. */
  | { readonly stop: "interrupted"; readonly index: number; readonly reason: string };

export type BatchResult = {
  readonly state: GameState;
  readonly lines: readonly LogLine[];
  readonly stop: BatchStop | null;
  /** The commands after the stop, in order. */
  readonly notApplied: readonly string[];
};

export function where(state: GameState): Where {
  const s = state.screen;
  const enc = s.screen === "encounter" ? s.enc : null;
  return { act: state.run.act, day: state.run.day, hp: state.run.hp, screen: s.screen, turn: enc?.turn ?? null, case: enc?.caseId ?? null };
}

export function newSession(game: Game, gameName: string, runSeed: number, difficulty: Difficulty): { readonly meta: SessionMeta; readonly state: GameState } {
  const state = newRun(game, { seed: seed(runSeed), difficulty });
  return { meta: { schema: 1, game: gameName, seed: runSeed, difficulty, coldOpen: state.run.coldOpen, contentHash: state.contentHash, start: stateHash(state) }, state };
}

/** A batch's commands: separated by ";" or new lines, blanks dropped. */
export function splitCommands(input: string): string[] {
  return input
    .split(/[;\n]/)
    .map((c) => c.trim())
    .filter((c) => c !== "");
}

/**
 * Why a batch should stop after an action although commands remain: the
 * player wrote them before it could see what this action revealed. Null
 * when the rest of the batch still reads the same screen.
 */
function interruption(before: GameState, after: GameState): string | null {
  const a = before.screen;
  const b = after.screen;
  if (b.screen === "over") return "the run is over";
  if (a.screen !== b.screen) return `the screen changed from ${a.screen} to ${b.screen}`;
  if (a.screen === "encounter" && b.screen === "encounter") {
    if (a.enc.key !== b.enc.key) return "a new encounter began";
    if (a.enc.turn !== b.enc.turn) return "your turn ended";
    if (b.enc.pending?.choice.choice === "scryPlace") return "a scry revealed a card you have not seen";
  }
  return null;
}

/**
 * Applies `commands` in order from `state`, logging each from line
 * `nextLine`. Stops at the first command that is not legal, and after any
 * action that revealed something the later commands could not have seen.
 */
export function applyBatch(game: Game, state: GameState, commands: readonly string[], nextLine: number): BatchResult {
  const lines: LogLine[] = [];
  let current = state;
  const done = (stop: BatchStop | null, from: number): BatchResult => ({ state: current, lines, stop, notApplied: commands.slice(from) });
  for (let i = 0; i < commands.length; i++) {
    const command = commands[i]!;
    const reject = (reason: string) => done({ stop: "rejected", index: i, command, reason }, i + 1);
    if (current.screen.screen === "over") return reject("the run is over");
    // A number names a line of the screen the player last saw, which an earlier command in this batch has changed.
    if (i > 0 && /^\d+$/.test(command)) return reject(`"${command}" is a number, and a number names a line of the screen you last saw; command ${i} changed that screen. Use the action's name in a batch.`);
    const before = observe(game, current);
    const named = actionNames(before);
    const parsed = parseCommand(command, named);
    if (!parsed.ok) return reject(parsed.error);
    const result = step(game, current, parsed.legal.action);
    if (!result.ok) return reject(`rejected by the game: ${result.rejected.reason}`);
    const name = named.find((n) => n.legal.key === parsed.legal.key)?.name ?? parsed.legal.key;
    lines.push({
      line: nextLine + lines.length,
      command,
      action: name,
      key: parsed.legal.key,
      before: stateHash(current),
      after: stateHash(result.state),
      at: where(current),
      happened: narrate(result.events, before, observe(game, result.state)),
    });
    const prev = current;
    current = result.state;
    if (i < commands.length - 1) {
      const why = interruption(prev, current);
      if (why !== null) return done({ stop: "interrupted", index: i, reason: why }, i + 1);
    }
  }
  return done(null, commands.length);
}

export class ReplayError extends Error {}

export type ReplayedLine = { readonly line: LogLine; readonly before: GameState; readonly after: GameState; readonly events: readonly EventBlock[] };

/**
 * Rebuilds the state from the seed and the log, checking every hash. Stops
 * after line `to` (0 is the state before line 1). Throws ReplayError on the
 * first mismatch, naming the line.
 */
export function replay(game: Game, meta: SessionMeta, lines: readonly LogLine[], opts: { readonly to?: number; readonly visit?: (r: ReplayedLine) => void } = {}): GameState {
  let state = newRun(game, { seed: seed(meta.seed), difficulty: meta.difficulty, coldOpen: meta.coldOpen });
  if (state.contentHash !== meta.contentHash) throw new ReplayError(`the game's content changed since this run began (content hash ${meta.contentHash}, now ${state.contentHash}), so its log cannot replay`);
  if (stateHash(state) !== meta.start) throw new ReplayError(`the starting state's hash is ${stateHash(state)}, but session.json recorded ${meta.start}`);
  const to = opts.to ?? lines.length;
  if (!Number.isSafeInteger(to) || to < 0 || to > lines.length) throw new ReplayError(`--to ${to} is outside the log: choose 0 to ${lines.length}`);
  for (let n = 1; n <= to; n++) {
    const l = lines[n - 1]!;
    if (l.line !== n) throw new ReplayError(`log line ${n} is numbered ${l.line}`);
    const hash = stateHash(state);
    if (hash !== l.before) throw new ReplayError(`line ${n}: the state before it hashes to ${hash}, but the log recorded ${l.before}`);
    const legal = legalActions(game, state).find((a) => a.key === l.key);
    if (legal === undefined) throw new ReplayError(`line ${n}: "${l.action}" (${l.key}) is not a legal action in the replayed state`);
    const result = step(game, state, legal.action);
    if (!result.ok) throw new ReplayError(`line ${n}: the game rejected ${l.key}: ${result.rejected.reason}`);
    const after = stateHash(result.state);
    if (after !== l.after) throw new ReplayError(`line ${n}: the state after it hashes to ${after}, but the log recorded ${l.after}`);
    opts.visit?.({ line: l, before: state, after: result.state, events: result.events });
    state = result.state;
  }
  return state;
}
