// Frames another build recorded, made again in this one (docs/yard/harness/BUILD.md X2). A frame (loops/README.md) is
// an id, tags and a save: a GameState shaped as the build that recorded it shaped it. A refactor that moves state, or a
// new schema (11 becomes 12 when the retune joins), leaves every recorded save unreadable by the next build. So a frame
// is kept as what any build can replay, the run log's way (BRIEF 5.13): its start and the action keys that reach it.
// The save converter in build.ts rebuilds a client save from its journal the same way.
//
// - `recordFrame`, in the build that recorded the frame: refuses unless the keys reach the save exactly (its hash).
// - `convertFrame`, in this build: replays the record and gives the frame at this build's schema and content. The
//   schema is core's SCHEMA; no number here names one.
// - `frameLoads`: whether a frame loads here, and why not.
//
// Where a frame's keys come from is the recorder's business: a client save's journal (`pathOfSave`), a run log
// (`pathOfLog`), or the sim's players replaying the play a frame's id names (loops/picture-diff.ts `record`).

import type { ActNo, CardId, CaseId, Difficulty, FlagId, Game, GameState, RelicId } from "@yard/core";
import { SCHEMA, contentHash, createLog, encSim, finishEncounter, initialRun, legalAction, legalActions, newRun, observe, seed, startEncounter, step } from "@yard/core";
import type { SavedRun } from "./build.ts";
import type { RunLog, RunLogSetup } from "./format.ts";
import { canonicalJson, hash64, stateHash } from "./hash.ts";
import { setupOf } from "./replay.ts";

/** A frame as the graphics loop reads it. */
export type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: GameState };

/**
 * A sampled encounter's start (the sim's encounterState): a fresh run's numbers, put straight into one case. `street`:
 * the act and day a street case starts as; null for any other case.
 */
export type SampledStart = {
  readonly seed: number;
  readonly difficulty: Difficulty;
  readonly caseId: string;
  readonly soured: boolean;
  readonly deck: readonly { readonly card: string; readonly upgraded: boolean }[];
  readonly relics: readonly string[];
  readonly flags: readonly string[];
  readonly hp: number;
  readonly gold: number;
  readonly street: { readonly act: ActNo; readonly day: number } | null;
};

/** Where a frame's play starts: a run, as a run log's header sets it up, or a sampled encounter. */
export type FrameStart = { readonly kind: "run"; readonly setup: RunLogSetup } | { readonly kind: "encounter"; readonly setup: SampledStart };

/** How to reach a frame in any build that plays the same rules: its start and the keys of the actions after it. */
export type FramePath = { readonly start: FrameStart; readonly keys: readonly string[] };

/**
 * A frame written so another build can make it again. `was`: the recording build's schema and content, the save's hash
 * in that build, and `seen`, the moment as the player met it (momentOf), which any build that plays the same rules
 * shows again.
 */
export type FrameRecord = {
  readonly id: string;
  readonly tags: readonly string[];
  readonly path: FramePath;
  readonly was: { readonly schema: number; readonly contentHash: string; readonly hash: string; readonly seen: string };
};

/** A frame this build cannot record or make again: why, and at which action (from 1; null before the first). */
export type Refused = { readonly ok: false; readonly id: string; readonly reason: string; readonly at: number | null };

/** The start's state in this build. */
export function startState(game: Game, start: FrameStart): GameState {
  if (start.kind === "run") return newRun(game, setupOf(start.setup));
  const s = start.setup;
  const run = initialRun(game, {
    seed: seed(s.seed),
    difficulty: s.difficulty,
    forced: {},
    deck: s.deck.map((c) => ({ card: c.card as CardId, upgraded: c.upgraded })),
    hp: s.hp,
    gold: s.gold,
    relics: s.relics as readonly RelicId[],
    flags: s.flags as readonly FlagId[],
  });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: s.caseId as CaseId, soured: s.soured, street: s.street });
  // As `step` does: an encounter can end as it starts.
  if (state.screen.screen === "encounter" && state.screen.enc.outcome !== null) finishEncounter(encSim(sim));
  return state;
}

/** Plays `path` in this build: the state it reaches, or the first action this build does not take there. */
export function replayPath(game: Game, path: FramePath): { readonly ok: true; readonly state: GameState } | { readonly ok: false; readonly reason: string; readonly at: number | null } {
  let state: GameState;
  try {
    state = startState(game, path.start);
  } catch (e) {
    return { ok: false, reason: `this build cannot start its play (${e instanceof Error ? e.message : String(e)})`, at: null };
  }
  for (const [i, key] of path.keys.entries()) {
    const legal = legalAction(game, state, key);
    if (legal === null) return { ok: false, reason: `${key} is not legal there`, at: i + 1 };
    const r = step(game, state, legal.action, { events: false });
    if (!r.ok) return { ok: false, reason: `${key} was rejected (${r.rejected.reason})`, at: i + 1 };
    state = r.state;
  }
  return { ok: true, state };
}

/**
 * The moment a state shows the player, in words no state shape enters: the screen, the act and day, the HP and gold,
 * the legal actions offered (as a set) and, in a fight, the energy, Block and hand, and each enemy's uid, HP and Block.
 * Nothing one game's mechanic adds (Drunk), so a refactor that moves a mechanic keeps it too. A refactor that moves
 * state keeps it; a changed rule or number that shows on the screen does not.
 */
export function momentOf(game: Game, state: GameState): string {
  const obs = observe(game, state);
  const s = obs.screen;
  const fight = s.view === "encounter" ? { energy: s.energy, block: s.block, hand: s.hand.map((h) => h.uid), enemies: s.enemies.map((e) => [e.uid, e.hp, e.maxHp, e.block]) } : null;
  return hash64(canonicalJson({ view: obs.screen.view, act: obs.run.act, day: obs.run.day, hp: obs.run.hp, maxHp: obs.run.maxHp, gold: obs.run.gold, legal: obs.legal.map((l) => l.key as string).sort(), fight }));
}

/** In the build that recorded `frame`: its record, refused unless `path` reaches its save exactly. */
export function recordFrame(game: Game, frame: Frame, path: FramePath): { readonly ok: true; readonly record: FrameRecord } | Refused {
  const r = replayPath(game, path);
  if (!r.ok) return { ok: false, id: frame.id, reason: r.reason, at: r.at };
  const hash = stateHash(frame.save);
  if (stateHash(r.state) !== hash) return { ok: false, id: frame.id, reason: "its path does not end in its save (record it in the build that recorded the frame)", at: path.keys.length };
  return { ok: true, record: { id: frame.id, tags: frame.tags, path, was: { schema: frame.save.schema, contentHash: frame.save.contentHash, hash, seen: momentOf(game, r.state) } } };
}

/**
 * In this build: the frame `rec` records, made again at this build's schema and content. Refused when its path does
 * not play here, or plays to another moment (a rule changed between the builds).
 */
export function convertFrame(game: Game, rec: FrameRecord): { readonly ok: true; readonly frame: Frame } | Refused {
  const r = replayPath(game, rec.path);
  if (!r.ok) return { ok: false, id: rec.id, reason: r.reason, at: r.at };
  if (momentOf(game, r.state) !== rec.was.seen) return { ok: false, id: rec.id, reason: "its path plays to another moment here (what is offered, the health or the screen differs): the rules changed between the builds", at: rec.path.keys.length };
  return { ok: true, frame: { id: rec.id, tags: rec.tags, save: r.state } };
}

/**
 * Whether `frame` loads in this build, as the client's save does (session/save.ts: the schema and the content hash
 * must match) and the engine reads it (its observation and legal actions); null when it does, else why not.
 */
export function frameLoads(game: Game, frame: Frame): string | null {
  const save = frame.save as Partial<GameState> | null;
  if (save === null || typeof save !== "object") return "its save is not a state";
  if (save.schema !== SCHEMA) return `its save is schema ${String(save.schema)}, this build's is ${SCHEMA}`;
  const have = contentHash(game.content);
  if (save.contentHash !== have) return `its save's content hash is ${String(save.contentHash)}, this build's is ${have}`;
  try {
    observe(game, frame.save);
    legalActions(game, frame.save);
  } catch (e) {
    return `this build cannot read its save (${e instanceof Error ? e.message.split("\n")[0] : String(e)})`;
  }
  if (stateHash(JSON.parse(JSON.stringify(frame.save))) !== stateHash(frame.save)) return "its save does not survive a JSON round trip";
  return null;
}

/** A client save's path, by its journal: the save converter's way (build.ts runLogFromSave). */
export function pathOfSave(save: SavedRun): FramePath {
  const run = save.state.run;
  return { start: { kind: "run", setup: { seed: run.seed, difficulty: run.difficulty, coldOpen: run.coldOpen, ...(run.deal === undefined ? {} : { deal: run.deal }) } }, keys: save.journal.map((e) => e.key) };
}

/** The path to the state after a run log's first `n` actions. */
export function pathOfLog(log: RunLog, n: number): FramePath {
  if (n < 0 || n > log.actions.length) throw new Error(`the log has ${log.actions.length} actions, not ${n}`);
  return { start: { kind: "run", setup: log.header.setup }, keys: log.actions.slice(0, n).map((a) => a.key) };
}

/** Frame records as JSON lines, and back. */
export function recordsText(records: readonly FrameRecord[]): string {
  return records.map((r) => JSON.stringify(r)).join("\n") + (records.length === 0 ? "" : "\n");
}

export function parseRecords(text: string): FrameRecord[] {
  return text
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l, i) => {
      const r = JSON.parse(l) as Partial<FrameRecord>;
      if (typeof r.id !== "string" || !Array.isArray(r.tags) || typeof r.path !== "object" || r.path === null || !Array.isArray(r.path.keys) || typeof r.was !== "object") throw new Error(`line ${i + 1}: not a frame record (id, tags, path, was)`);
      return r as FrameRecord;
    });
}
