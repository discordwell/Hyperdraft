// The trace gate (loops-game, 2026-12-05). A speed-up must not change the game or how the bots play it, so a
// fixed set of seeds is played by every named skill (cli.ts SKILLS): whole runs through the harness the sims
// measure with, sampled single encounters over every case, and one build on the STAND-IN bench. Each item gives
// one line: a digest of every action taken, every decision's search result, every event, the final state, and
// the run's measured row and stats (timings left out). The lines recorded at a commit are the gate
// (test/trace/digest.txt); bin/trace.ts checks or records them, and test/trace.soak.test.ts checks them.

import { createHash } from "node:crypto";
import type { Difficulty, Game, GameState } from "@yard/core";
import { defaultTuning, legalAction, observe, step, withNamedTuning } from "@yard/core";
import { encounterState, rand, randomEncounterSetup } from "./bot.ts";
import { benchBuild, benchGame, buildOf } from "./bench.ts";
import type { Stats } from "./metrics.ts";
import { newStats } from "./metrics.ts";
import { playMeasuredRun } from "./harness.ts";
import { publicModel } from "./model.ts";
import type { SkillName } from "./cli.ts";
import { SKILLS, benchLacks, parseFlags, splitFlags } from "./cli.ts";
import type { GameRef } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";

/** One item of the gate: a whole run, a sampled encounter, or the bench for the build an expert run leaves. */
export type TraceItem =
  | { readonly kind: "run"; readonly skill: SkillName; readonly seed: number; readonly difficulty: Difficulty }
  | { readonly kind: "encounter"; readonly skill: SkillName; readonly seed: number }
  | { readonly kind: "bench"; readonly seed: number };

export type TraceJob = { readonly game: GameRef; readonly items: readonly TraceItem[] };

export const TRACE_SKILLS = Object.keys(SKILLS) as SkillName[];

/**
 * The gate's items: for every skill, 6 Regular and 2 Hard runs of dev seeds far from the ones tuning reads
 * (dev[9000..)), and 12 sampled encounters (random decks, relics and flags over every case, as the fire census
 * draws them); and the bench for the first expert run's build, played by G1 as the refit's labels play it.
 */
/**
 * The gate's items for `game`: `traceItems`, less the bench where the game lacks the stand-in bench's cases (as the text
 * digest leaves it out), so a game other than the first can keep a trace (HR check: the bench threw "unknown case
 * wine_cellar" on any other game).
 */
export function traceItemsFor(game: Game): TraceItem[] {
  const lacks = benchLacks(game).length > 0;
  return traceItems().filter((it) => it.kind !== "bench" || !lacks);
}

export function traceItems(): TraceItem[] {
  const items: TraceItem[] = [];
  const dev = (i: number) => 1_000_000 + (9000 + i) * 7 + 3;
  for (const skill of TRACE_SKILLS) {
    for (let i = 0; i < 8; i++) items.push({ kind: "run", skill, seed: dev(i), difficulty: i < 6 ? "regular" : "hard" });
    for (let i = 0; i < 12; i++) items.push({ kind: "encounter", skill, seed: 7_300_001 + i });
  }
  items.push({ kind: "bench", seed: dev(0) });
  return items;
}

export function traceLabel(it: TraceItem): string {
  if (it.kind === "bench") return `bench expert-build ${it.seed}`;
  return it.kind === "run" ? `run ${it.skill} ${it.difficulty} ${it.seed}` : `encounter ${it.skill} ${it.seed}`;
}

const specOf = (skill: SkillName) => parseFlags(splitFlags(SKILLS[skill].flags)).spec;

/** The stats without what the clock measures. */
/**
 * The stats as the digest reads them. The count of stalled runs (2026-12-11) is left out: it is read from each run's
 * result, which the digest holds, so a gate recorded before it keeps its lines while the play is the same.
 */
function statsResult(s: Stats): unknown {
  // The deck's size at each boss (2026-12-19) is read from the actions the digest holds: left out, as `stalled` is.
  const { cost, seconds, botSeconds, stalled: _stalled, bossDeckSum: _decks, bossDeckN: _deckRuns, ...rest } = s;
  return { ...rest, cost: { decisions: cost.decisions, searches: cost.searches } };
}

type Digest = { update(s: string): void; done(): string };

function digest(): Digest {
  const h = createHash("sha256");
  return { update: (s) => void h.update(s), done: () => h.digest("hex").slice(0, 24) };
}

function traceRun(game: Game, skill: SkillName, seed: number, difficulty: Difficulty, ended?: (state: GameState) => void): string {
  const d = digest();
  const stats = newStats();
  let actions = 0;
  const last: { state: GameState | null } = { state: null };
  const row = playMeasuredRun(game, seed, makeBot(game, specOf(skill)), stats, {
    difficulty,
    cap: 20_000,
    tier0: "off",
    onStep: (seen) => {
      actions++;
      last.state = seen.after;
      const s = seen.decision.search;
      d.update(`${seen.decision.key}|${s === null ? "-" : `${s.plans},${s.best},${s.second},${s.greedy},${s.capHit},${s.turnStart}`}|${JSON.stringify(seen.events)}\n`);
    },
  });
  // A run's growth (growth.ts) is read from the keys of its actions, which the digest holds, and a watch reads again
  // what was played: both are left out, so a gate recorded before them keeps its lines while the play is the same.
  const { seconds, botSeconds, growth: _growth, watch: _watch, bossDecks: _bossDecks, ...result } = row;
  if (last.state !== null) ended?.(last.state);
  d.update(JSON.stringify(last.state));
  d.update(JSON.stringify(result));
  d.update(JSON.stringify(statsResult(stats)));
  return `${row.result} act ${row.act} day ${row.day} actions ${actions} ${d.done()}`;
}

function traceEncounter(game: Game, skill: SkillName, seed: number): string {
  const d = digest();
  let state = encounterState(game, randomEncounterSetup(game, rand(seed)), seed);
  const bot = makeBot(game, specOf(skill));
  bot.reset();
  let actions = 0;
  for (; actions < 3000 && state.screen.screen === "encounter"; actions++) {
    const obs = observe(game, state);
    const decision = bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, decision.key);
    if (legal === null) throw new Error(`trace: ${skill} chose ${decision.key}, which is not legal`);
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error("trace: a legal action was rejected");
    const s = decision.search;
    d.update(`${decision.key}|${s === null ? "-" : `${s.plans},${s.best},${s.second},${s.greedy},${s.capHit},${s.turnStart}`}|${JSON.stringify(r.events)}\n`);
    state = r.state;
  }
  d.update(JSON.stringify(state));
  const result = state.screen.screen === "encounter" ? "capped" : (state.run.lastEncounter?.result ?? "none");
  return `${result} actions ${actions} ${d.done()}`;
}

function traceBench(game: Game, seed: number, played?: GameState): string {
  // The build the expert's run on `seed` leaves, played on the bench by G1 on one sample: that run's end when its item
  // was played in the same job, else the run played here.
  const last: { state: GameState | null } = { state: played ?? null };
  if (played === undefined) {
    const bot = makeBot(game, specOf("expert"));
    playMeasuredRun(game, seed, bot, newStats(), { difficulty: "regular", cap: 20_000, tier0: "off", onStep: (seen) => void (last.state = seen.after) });
  }
  if (last.state === null) throw new Error("trace: the bench's run took no step");
  const bench = benchGame(game);
  const results = benchBuild(bench, buildOf(last.state), makeBot(bench, { bot: "greedy" }), 0);
  const d = digest();
  d.update(JSON.stringify(results));
  return `fights ${results.length} lost ${results.reduce((a, r) => a + r.hpLost, 0)} ${d.done()}`;
}

/** The expert's Regular run whose build the bench plays (traceBench). */
const benchRun = (it: TraceItem, seed: number): boolean => it.kind === "run" && it.skill === "expert" && it.difficulty === "regular" && it.seed === seed;

/**
 * One line per item: its label, then what it played to and its digest. `ends` keeps the end of each expert Regular run
 * played, by seed, for a bench item after it (traceJobsOf puts the two in one job).
 */
export function traceLine(game: Game, it: TraceItem, ends?: Map<number, GameState>): string {
  const keep = ends === undefined || it.kind !== "run" || !benchRun(it, it.seed) ? undefined : (s: GameState) => void ends.set(it.seed, s);
  const body = it.kind === "run" ? traceRun(game, it.skill, it.seed, it.difficulty, keep) : it.kind === "encounter" ? traceEncounter(game, it.skill, it.seed) : traceBench(game, it.seed, ends?.get(it.seed));
  return `${traceLabel(it)}: ${body}`;
}

export async function traceJob(job: TraceJob): Promise<string[]> {
  const game = await loadGame(job.game);
  const ends = new Map<number, GameState>();
  return job.items.map((it) => traceLine(game, it, ends));
}

/**
 * The gate's jobs: one an item, but the bench in the job of the expert's run whose build it plays, so that run is played
 * once (Her Mark 5: the bench played the expert's Regular run on its seed again, a 34 s item of the gate's 1,600).
 */
export function traceJobsOf(game: GameRef, items: readonly TraceItem[]): TraceJob[] {
  const jobs: TraceItem[][] = items.filter((it) => it.kind !== "bench").map((it) => [it]);
  for (const b of items) {
    if (b.kind !== "bench") continue;
    const host = jobs.find((j) => benchRun(j[0]!, b.seed));
    if (host === undefined) jobs.push([b]);
    else host.push(b);
  }
  return jobs.map((its) => ({ game, items: its }));
}

/** The jobs' lines put back in the items' order. */
export function inItemOrder(items: readonly TraceItem[], lines: readonly string[]): string[] {
  const by = new Map(lines.map((l) => [l.slice(0, l.indexOf(":")), l]));
  return items.map((it) => by.get(traceLabel(it)) ?? `${traceLabel(it)}: (not played)`);
}

/** Where the gate's lines are recorded: the default tuning's. */
export const TRACE_FILE = new URL("../test/trace/digest.txt", import.meta.url);

/**
 * Where the gate's lines for a named tuning are recorded (BRIEF 5.11): the default's file when `tuning` is absent, and
 * `digest.<name>.txt` for any other, so each tuning keeps its own gate.
 */
export function traceFile(tuning: string | undefined): URL {
  return tuning === undefined ? TRACE_FILE : new URL(`../test/trace/digest.${tuning}.txt`, import.meta.url);
}

/**
 * The named tuning a slow test or the gameplay loop's soak plays (`pnpm game:soak --tuning NAME` sets YARD_TUNING), or
 * undefined for the game's default. A name equal to the default is the default.
 */
export function tuningFromEnv(game: Game): string | undefined {
  const name = process.env["YARD_TUNING"];
  return name === undefined || name === "" || name === defaultTuning(game) ? undefined : name;
}

/** The game under YARD_TUNING's tuning (tuningFromEnv), for the slow tests. */
export function gameFromEnv(game: Game): Game {
  const name = tuningFromEnv(game);
  return name === undefined ? game : withNamedTuning(game, name);
}

/** The flags that start the text game (`pnpm play`, `pnpm play:session new`) under YARD_TUNING's tuning: none for the default. */
export function tuningFlagsFromEnv(game: Game): string[] {
  const name = tuningFromEnv(game);
  return name === undefined ? [] : ["--tuning", name];
}

/** The recorded lines, without the file's comment lines. */
export function traceLines(text: string): string[] {
  return text.split("\n").filter((l) => l.length > 0 && !l.startsWith("#"));
}
