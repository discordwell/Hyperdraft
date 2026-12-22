// A shell game's run replayed through its own engine (BRIEF 5.13; the shell's session/record.ts writes the run). The
// engine is deterministic: the run starts from its header's setup and profile, each action's key is stepped in order,
// and every hash the record carries is checked. What a reader wants of each step (the options, the choice, what
// happened) is then the engine's own: its legal actions, their names and its narration. Pure: no DOM, no vite.
//
// A run log names its game in its header. A shell game's names its manifest id; the first game's names its content
// (the chassis's reader, packages/sim, reads those). `shellGameOf` tells the two apart from the manifests.

import type { Refusal, RunLog, RunLogAction, RunMark } from "@yard/protocol";
import { stateHash } from "../../protocol/src/runlog/hash.ts";
import type { ActionKey, Difficulty, Engine, EventOf, GameShape, Log, ObsOf, Refused, StateOf, Stepped } from "../src/engine.ts";

/** What the replay needs of a game: its manifest id and its engine. */
export type ReplayGame<G extends GameShape> = { readonly id: string; readonly engine: Engine<G> };

/** One replayed step: the options the player chose from, the choice, and what the engine says happened. */
export type ShellStep<G extends GameShape> = {
  readonly entry: RunLogAction;
  readonly before: ObsOf<G>;
  /**
   * The actions the engine listed then, by key and name, and the one taken where the list left it out (a look at the top
   * of a pile lists a few answers and takes any), so the choice is always among them.
   */
  readonly options: readonly { readonly key: string; readonly name: string }[];
  readonly name: string;
  readonly after: ObsOf<G>;
  /** The step told in lines (Engine.narrate). */
  readonly lines: readonly string[];
  /** What the step means to the reader of people's runs (Engine.marks), or null when the game says none. */
  readonly marks: readonly RunMark[] | null;
};

export type ShellRun<G extends GameShape> = {
  readonly log: RunLog;
  readonly start: StateOf<G>;
  readonly final: StateOf<G>;
  readonly steps: readonly ShellStep<G>[];
  /** The fight the run began in (Engine.opening), or null: it began elsewhere, or the game says none. */
  readonly opening: Extract<RunMark, { readonly t: "fight" }> | null;
  /** How it ended: the footer's, or the engine's for a run that ended with no footer read; "unfinished" else. */
  readonly result: "won" | "lost" | "abandoned" | "unfinished";
};

export type ShellReplayed<G extends GameShape> = { readonly ok: true; readonly run: ShellRun<G> } | { readonly ok: false; readonly refusal: Refusal };

/** The step, or the engine's refusal: a key it cannot even read (a log can say anything) is a refusal too. */
function tried<G extends GameShape>(e: Engine<G>, state: StateOf<G>, key: string): Stepped<G> | Refused {
  try {
    return e.step(state, key as ActionKey);
  } catch (x) {
    return { ok: false, reason: x instanceof Error ? x.message : String(x) };
  }
}

/** An action's name, or its key where the engine has no name for one it does not list. */
function nameIn<G extends GameShape>(e: Engine<G>, obs: ObsOf<G>, key: string): string {
  try {
    return e.name(obs, key as ActionKey);
  } catch {
    return key;
  }
}

const isDifficulty = (v: unknown): v is Difficulty => v === "regular" || v === "hard";

/**
 * One step as the replay steps it, for a reader that needs the states and the whole log (the balance read,
 * harness/stop/balance.ts), which a replayed step does not keep. Called in order; a run refused after some steps has
 * been visited that far, and its reader drops what it gathered.
 */
export type ReplayVisit<G extends GameShape> = (step: { readonly entry: RunLogAction; readonly before: StateOf<G>; readonly after: StateOf<G>; readonly log: Log<EventOf<G>> }) => void;

/**
 * Replays `log` through the game's engine. Refuses, before the first action, a run of another game, schema or content,
 * or one whose start differs; then at the first action the engine refuses (one it takes and does not list is played on)
 * or whose carried hash differs; then a footer whose hash differs. A refusal names the build that wrote the run, which
 * replays it.
 */
export function replayShellRun<G extends GameShape>(game: ReplayGame<G>, log: RunLog, commit: string | null, visit?: ReplayVisit<G>): ShellReplayed<G> {
  const e = game.engine;
  const h = log.header;
  const setup = h.setup as unknown as { readonly seed?: unknown; readonly difficulty?: unknown; readonly tuning?: unknown; readonly profile?: unknown };
  const variant = typeof setup.tuning === "string" ? setup.tuning : null;
  const have = { commit, contentHash: e.contentHash(variant) ?? "(this build lacks the variant)", schema: e.schema, tuning: null };
  const refuse = (reason: string, at: number | null): ShellReplayed<G> => ({ ok: false, refusal: { reason, at, wants: h.build, have } });
  if (h.game !== game.id) return refuse(`it is a run of ${h.game}, not ${game.id}`, null);
  if (h.build.schema !== e.schema) return refuse(`its state schema is ${h.build.schema}, this build's is ${e.schema}`, null);
  if (e.contentHash(variant) === null) return refuse(`this build has no variant ${String(variant)}`, null);
  if (h.build.contentHash !== have.contentHash) return refuse(`its content hash is ${h.build.contentHash}, this build's is ${have.contentHash}`, null);
  if (typeof setup.seed !== "number" || !isDifficulty(setup.difficulty)) return refuse("its header holds no seed or difficulty", null);
  let state: StateOf<G>;
  try {
    state = e.newRun({ seed: setup.seed, difficulty: setup.difficulty, variant }, e.profiles.parse(setup.profile ?? null));
  } catch (x) {
    return refuse(`this build cannot start its run (${x instanceof Error ? x.message : String(x)})`, null);
  }
  if (stateHash(state) !== h.start) return refuse("this build starts the run in another state", null);
  const start = state;
  // Each state is looked at once and then hashed, as the page does (session/session.ts `act`): in builds before
  // 2026-12-22 looking at some fights' states changed them, so any other order led to other hashes than those recorded.
  const first = e.observe(start);
  let before = first;
  const steps: ShellStep<G>[] = [];
  let ended: "won" | "lost" | null = null;
  for (const entry of log.actions) {
    const options = e.legal(before).map((l) => ({ key: l.key as string, name: e.name(before, l.key) }));
    if (!options.some((o) => o.key === entry.key)) options.push({ key: entry.key, name: nameIn(e, before, entry.key) });
    // The engine alone says whether a key can be done: `legal` may list a sample of them (a course dragged freely).
    const r = tried(e, state, entry.key);
    if (!r.ok) return refuse(`${entry.key} was refused (${r.reason})`, entry.n);
    const after = e.observe(r.state);
    if (entry.hash !== undefined && stateHash(r.state) !== entry.hash) return refuse("the state after it differs from the one recorded", entry.n);
    visit?.({ entry, before: state, after: r.state, log: r.log });
    steps.push({ entry, before, options, name: nameIn(e, before, entry.key), after, lines: e.narrate(r.log, before, after), marks: e.marks?.(r.log, before, after) ?? null });
    ended = e.ended(r.log) ?? ended;
    state = r.state;
    before = after;
  }
  if (log.footer !== null && stateHash(state) !== log.footer.hash) return refuse("the final state differs from the one recorded", log.footer.n);
  const result = log.footer !== null ? log.footer.summary.result : (ended ?? "unfinished");
  return { ok: true, run: { log, start, final: state, steps, opening: e.opening?.(first) ?? null, result } };
}

/** The ms a step took the player, less the replay it waited for (format.ts RunLogAction.wait), or null unmeasured. */
const ownMs = (a: RunLogAction): number | null => (a.ms === undefined ? null : Math.max(0, a.ms - (a.wait ?? 0)));

/** One row a decision: what was offered, what was taken, and how long the player took (sim:runlog's decisions.jsonl). */
export function decisionRows<G extends GameShape>(run: ShellRun<G>): Record<string, unknown>[] {
  return run.steps.map((s) => ({ run: run.log.header.runId, game: run.log.header.game, n: s.entry.n, chose: s.entry.key, name: s.name, options: s.options, ms: ownMs(s.entry), ...(s.entry.undo === undefined ? {} : { undo: s.entry.undo }), ...(s.entry.look === undefined ? {} : { look: s.entry.look }) }));
}

/** The run told action by action: each choice among how many, the player's time, undos and looks, and what happened. */
export function shellRunReport<G extends GameShape>(run: ShellRun<G>, file: string): string {
  const h = run.log.header;
  const out: string[] = [];
  const own = run.steps.map((s) => ownMs(s.entry)).filter((x): x is number => x !== null);
  out.push(`# ${h.runId} · ${h.game} · ${run.result} · ${h.setup.difficulty} · seed ${h.setup.seed}${h.setup.tuning === undefined ? "" : ` · ${h.setup.tuning}`}`);
  out.push("");
  out.push(`${file} · build ${h.build.commit ?? "?"} (content ${h.build.contentHash}, schema ${h.build.schema}) · ${run.steps.length} actions${own.length === 0 ? "" : ` · ${(own.reduce((a, b) => a + b, 0) / 1000).toFixed(0)} s of the player's own time`}`);
  out.push("");
  for (const s of run.steps) {
    const extra = [s.entry.undo === undefined ? null : `took back ${s.entry.undo.join(", ")}`, s.entry.look === undefined ? null : `looked at ${s.entry.look.join(", ")}`, ownMs(s.entry) === null ? null : `${(ownMs(s.entry)! / 1000).toFixed(1)} s`].filter((x) => x !== null);
    out.push(`${s.entry.n}. ${s.name} (of ${s.options.length})${extra.length === 0 ? "" : ` · ${extra.join(" · ")}`}`);
    for (const l of s.lines) out.push(`   ${l}`);
  }
  out.push("");
  return out.join("\n");
}
