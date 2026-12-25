// A play session for a model player (bible part 3 section 4, Tier 2): a run
// played across many separate shell calls, one batch of commands per call,
// with every applied action logged against the state hash before and after
// so a replay from the seed can check each line. Pure: no files here
// (store.ts holds them).

import { gameForRun, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Action, ActionKey, CaseId, Difficulty, EventBlock, Game, GameState, LogEntry, ScreenKind, TuningName } from "@yard/core";
import { actionNames, nameActions, narrate, parseCommand, refusedWhy, settingDone } from "@yard/protocol";
import { stateHash } from "./hash.ts";
import { sceneStory } from "./story.ts";

export type SessionMeta = {
  readonly schema: 1;
  /** The game's name, for the driver that loads it. */
  readonly game: string;
  readonly seed: number;
  /** What the tools `look` and `weigh` go by: "page", only what the pages of this run have shown; absent, all that the wiki tells. "none": the run is played without them. */
  readonly knows?: "page" | "none";
  readonly difficulty: Difficulty;
  /** The named tuning the run plays under (BRIEF 5.11); absent: the game's default. The driver loads the game under it. */
  readonly tuning?: TuningName;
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
  /** On a step that turned the day or started an act, the story's passages (story.ts), printed in full mode. */
  readonly story?: readonly string[];
  /** On a step that came to a map row's scene, its lines (story.ts sceneStory): the screen prints them; `story` reprints them. */
  readonly scenes?: readonly string[];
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

/** A new run of `game` (under the named tuning if one is given; play it on gameForRun(game, state.run)). */
export function newSession(game: Game, gameName: string, runSeed: number, difficulty: Difficulty, tuning?: TuningName): { readonly meta: SessionMeta; readonly state: GameState } {
  const state = newRun(game, { seed: seed(runSeed), difficulty, ...(tuning === undefined ? {} : { tuning }) });
  const named = state.run.tuning === undefined ? {} : { tuning: state.run.tuning };
  return { meta: { schema: 1, game: gameName, seed: runSeed, difficulty, ...named, coldOpen: state.run.coldOpen, contentHash: state.contentHash, start: stateHash(state) }, state };
}

/**
 * A batch's commands: separated by ";" or new lines, blanks dropped. "give up Nip #5" is no command: it is the last part of
 * the end of the turn before it ("End turn: Bosun 1 strikes; give up Nip #5").
 */
export function splitCommands(input: string): string[] {
  const out: string[] = [];
  for (const c of input.split(/[;\n]/).map((x) => x.trim())) {
    const last = out.at(-1);
    if (last !== undefined && /^(give up|halve) /i.test(c) && /^end turn:/i.test(last)) out[out.length - 1] = `${last}; ${c}`;
    // An answer to a look at the deck is listed whole, with what goes: "scry: keep Jab #3; discard Shot #7". Regression (a
    // test player of Harrow, 2026-12-25): typed as it was listed, it was cut in two, and the second half was refused.
    else if (last !== undefined && /^discard /i.test(c) && /^scry:? *keep\b[^;]*$/i.test(last)) out[out.length - 1] = `${last}; ${c}`;
    else if (c !== "") out.push(c);
  }
  return out;
}

/**
 * The command that stands at `i`, and of how many of the parts it is: an action whose listed name or id holds a ";" itself
 * was cut at it. Regression (a test player of Only Skating, 2026-12-25): a row of a look into the pile, typed as it was
 * listed. An id of Pelagic's cut so ("mech:fall:ink:c17d.c25;in=f5") is another act that is there too.
 */
export function nextOf(commands: readonly string[], i: number, named: readonly { readonly name: string; readonly legal: { readonly key: string } }[]): { readonly command: string; readonly took: number } {
  const plain = (x: string): string => x.replace(/\s+/g, " ").trim().toLowerCase();
  for (let took = commands.length - i; took > 1; took--) {
    const parts = commands.slice(i, i + took), typed = plain(parts.join("; ")), id = parts.join(";");
    const hit = named.find((n) => plain(n.name) === typed || n.legal.key === id);
    if (hit !== undefined) return { command: hit.legal.key === id ? id : hit.name, took };
  }
  return { command: commands[i]!, took: 1 };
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
  // A scene of the map's row shows on the screen after the step that played it, until the next action (core run/map.ts).
  if ((after.run.map?.scenes ?? []).length > 0) return "a scene played";
  if (a.screen !== b.screen) return `the screen changed from ${a.screen} to ${b.screen}`;
  if (a.screen === "encounter" && b.screen === "encounter") {
    if (a.enc.key !== b.enc.key) return "a new encounter began";
    if (a.enc.turn !== b.enc.turn) return "your turn ended";
    if (b.enc.pending?.choice.choice === "scryPlace") return "a scry revealed cards you have not seen";
  }
  return null;
}

/**
 * Applies `commands` in order from `state`, logging each from line
 * `nextLine`. Stops at the first command that is not legal, and after any
 * action that revealed something the later commands could not have seen.
 */
/** The story a step told as text lines, or none (the text game passes content-noir's; story.ts sets the words). */
export type StoryOf = (before: GameState, after: GameState, action: Action, events: readonly LogEntry[]) => readonly string[];

export function applyBatch(game: Game, state: GameState, commands: readonly string[], nextLine: number, storyOf: StoryOf | null = null): BatchResult {
  const lines: LogLine[] = [];
  let current = state;
  const done = (stop: BatchStop | null, from: number): BatchResult => ({ state: current, lines, stop, notApplied: commands.slice(from) });
  for (let i = 0; i < commands.length; i++) {
    const before = observe(game, current), named = actionNames(before), at = i;
    const { command, took } = nextOf(commands, i, named);
    i += took - 1;
    const reject = (reason: string) => done({ stop: "rejected", index: at, command, reason }, i + 1);
    if (current.screen.screen === "over") return reject("the run is over");
    // A number names a line of the screen the player last saw, which an earlier command in this batch has changed.
    if (at > 0 && /^\d+$/.test(command)) return reject(`"${command}" is a number, and a number names a line of the screen you last saw; command ${at} changed that screen. Use the action's name in a batch.`);
    const parsed = parseCommand(command, named, before, game);
    if (!parsed.ok) return reject(parsed.error);
    const result = step(game, current, parsed.legal.action);
    // The module's words for a row it refuses, where it gives them (T5 r1 finding F6: "illegal" alone).
    if (!result.ok) return reject(`rejected by the game: ${result.rejected.reason === "illegal" ? (result.rejected.why ?? refusedWhy(parsed.legal.action, before) ?? "illegal") : result.rejected.reason}`);
    // A payload the player typed that is none of the listed actions (two lays and a highball) is named by the module's
    // own name for it, never its key (ask last-train T5-typed-whistle-name: "endTurn:12@1,13@2" in the log).
    const name = named.find((n) => n.legal.key === parsed.legal.key)?.name ?? nameActions(game, current, [parsed.legal])[0]?.name ?? parsed.legal.key;
    lines.push({
      line: nextLine + lines.length,
      command,
      action: name,
      key: parsed.legal.key,
      before: stateHash(current),
      after: stateHash(result.state),
      at: where(current),
      happened: ((after) => [...settingDone(parsed.legal.action, before, after), ...narrate(result.events, before, after, { content: game.content, asListed: true })])(observe(game, result.state)),
      ...((): { story?: readonly string[] } => {
        const story = storyOf?.(current, result.state, parsed.legal.action, result.events) ?? [];
        return story.length === 0 ? {} : { story };
      })(),
      ...((): { scenes?: readonly string[] } => {
        const scenes = sceneStory(observe(game, result.state));
        return scenes.length === 0 ? {} : { scenes };
      })(),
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
export function replay(base: Game, meta: SessionMeta, lines: readonly LogLine[], opts: { readonly to?: number; readonly visit?: (r: ReplayedLine) => void } = {}): GameState {
  let state = newRun(base, { seed: seed(meta.seed), difficulty: meta.difficulty, coldOpen: meta.coldOpen, ...(meta.tuning === undefined ? {} : { tuning: meta.tuning }) });
  const game = gameForRun(base, state.run);
  if (state.contentHash !== meta.contentHash) throw new ReplayError(`the game's content changed since this run began (content hash ${meta.contentHash}, now ${state.contentHash}), so its log cannot replay`);
  if (stateHash(state) !== meta.start) throw new ReplayError(`the starting state's hash is ${stateHash(state)}, but session.json recorded ${meta.start}`);
  const to = opts.to ?? lines.length;
  if (!Number.isSafeInteger(to) || to < 0 || to > lines.length) throw new ReplayError(`--to ${to} is outside the log: choose 0 to ${lines.length}`);
  for (let n = 1; n <= to; n++) {
    const l = lines[n - 1]!;
    if (l.line !== n) throw new ReplayError(`log line ${n} is numbered ${l.line}`);
    const hash = stateHash(state);
    if (hash !== l.before) throw new ReplayError(`line ${n}: the state before it hashes to ${hash}, but the log recorded ${l.before}`);
    const legal = legalAction(game, state, l.key);
    if (legal === null) throw new ReplayError(`line ${n}: "${l.action}" (${l.key}) is not a legal action in the replayed state`);
    const result = step(game, state, legal.action);
    if (!result.ok) throw new ReplayError(`line ${n}: the game rejected ${l.key}: ${result.rejected.reason}`);
    const after = stateHash(result.state);
    if (after !== l.after) throw new ReplayError(`line ${n}: the state after it hashes to ${after}, but the log recorded ${l.after}`);
    opts.visit?.({ line: l, before: state, after: result.state, events: result.events });
    state = result.state;
  }
  return state;
}

/** The first line before which the rebuilt run stood somewhere other than the log recorded. */
export type Drift = { readonly line: number; readonly logged: Where; readonly now: Where };

export type KeyReplay = {
  /** Lines 1 to this one were applied, each by a key legal in the rebuilt state. */
  readonly replayed: number;
  /** Why the replay stopped before the log's end, or null when every line applied. */
  readonly stop: string | null;
  /** The first line at whose start the rebuilt position (act, day, HP, screen, turn, case) differs from the logged one, or null. */
  readonly drift: Drift | null;
  readonly state: GameState;
};

const sameWhere = (a: Where, b: Where): boolean =>
  a.act === b.act && a.day === b.day && a.hp === b.hp && a.screen === b.screen && a.turn === b.turn && a.case === b.case;

/**
 * Rebuilds a run from the seed by the logged action keys alone, checking no
 * hash, so an old log can be read against changed content or rules. It
 * stops at the first key that is not legal in the rebuilt state, and names
 * the first line where the rebuilt run already stood somewhere else.
 */
export function replayKeys(game: Game, meta: SessionMeta, lines: readonly LogLine[]): KeyReplay {
  let state = newRun(game, { seed: seed(meta.seed), difficulty: meta.difficulty, coldOpen: meta.coldOpen });
  let drift: Drift | null = null;
  for (const l of lines) {
    const now = where(state);
    if (drift === null && !sameWhere(now, l.at)) drift = { line: l.line, logged: l.at, now };
    const legal = legalAction(game, state, l.key);
    const stop = (why: string): KeyReplay => ({ replayed: l.line - 1, stop: `line ${l.line}: "${l.action}" (${l.key}) ${why}`, drift, state });
    if (legal === null) return stop("is not a legal action in the rebuilt state");
    const result = step(game, state, legal.action);
    if (!result.ok) return stop(`was rejected: ${result.rejected.reason}`);
    state = result.state;
  }
  return { replayed: lines.length, stop: null, drift, state };
}
