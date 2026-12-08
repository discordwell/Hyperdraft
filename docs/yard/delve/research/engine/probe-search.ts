// The search probe (delve T1, engine-costs.md finding 10 and §3; the architect's shape E). It plays whole runs of a
// game with T2 at its defaults. At every decision where T2 searched, it searches the same sample again with the same
// parameters, times that search, and reads its cost from the SearchResult: the plays at the root, the nodes
// expanded, the leaves valued. It edits nothing under yard/packages; it imports core, sim and the lock by path.
//
// From yard/:
//   node ../docs/yard/delve/research/engine/probe-search.ts --seeds dev:0..10 --decisions 5000 --wide 50 \
//     > ../docs/yard/delve/research/engine/probe-search.json
//
// --wide N also searches each sample with beam N and the cap raised in step, and says whether the default's best plan
// is worse (the board fork's measure, research.md K13). --game names any game with a manifest (default four-dollars).
//
// It holds one slot of the machine's worker lock and runs on one thread. It refuses frozen seeds. It throws, never
// guesses, when its re-run differs from the bot's own search or its expansions disagree with the search's cap flag.

import { execFileSync } from "node:child_process";
import { loadavg } from "node:os";
import { performance } from "node:perf_hooks";
import { parseArgs } from "node:util";
import type { Difficulty, Game, GameState } from "../../../../../yard/packages/core/src/index.ts";
import { legalAction, newRun, observe, playActionsOf, seed, step } from "../../../../../yard/packages/core/src/index.ts";
import { packUrl, readManifest } from "../../../../../yard/packages/core/node/manifest.ts";
import { withSlots } from "../../../../../yard/packages/lock/src/index.ts";
import type { Decision, SearchResult, T2Params } from "../../../../../yard/packages/sim/src/index.ts";
import { BOT_DEFAULTS, SearchBot, T2_DEFAULTS, loadGame, publicModel, searchTurn, seedsOf, simIn } from "../../../../../yard/packages/sim/src/index.ts";
import type { Spread } from "../../../../../yard/tools/art/check/rules.ts";
import { spread } from "../../../../../yard/tools/art/check/rules.ts";

export type ProbeDecision = {
  readonly seed: number;
  readonly turn: number;
  /** Legal plays at the root (card and target pairs). */
  readonly plays: number;
  /** Nodes expanded: every child of each is tried and valued. */
  readonly expansions: number;
  /** Nodes valued by the leaf (leafValue) in the main tree, the root included. */
  readonly leaves: number;
  /** Wall time of the re-run search. */
  readonly ms: number;
  readonly tier: string;
  /** The deepest level that holds a valued node: plays in the longest plan the tree reached. */
  readonly depth: number;
  /** Plays that met hidden information; each is valued by small searches on re-drawn samples, outside `leaves`. */
  readonly chance: number;
  readonly capHit: boolean;
  /** Engine calls the re-run made (SearchCounter): plays, choices and enemy turns applied, chance searches included. */
  readonly steps: number;
  /** Wall time of the bot's own decision, its search and its plan's replay. */
  readonly botMs: number;
  /** With `--wide`: the same sample searched with a wider beam. */
  readonly wide?: Wide;
};

/**
 * The same sample searched with a wider beam and the cap raised in step (K13's measure: is beam 10's best line worse
 * than beam 50's on the same cards). `gap` is the wide search's best plan value less the default's, in the leaf's
 * units. It can fall below 0: a chance play's samples are keyed by how many plans came before it, so the two searches
 * draw different samples for it, and a wider beam may also drop a line a narrow one kept.
 */
export type Wide = { readonly beam: number; readonly cap: number; readonly gap: number; readonly worse: boolean; readonly capHit: boolean; readonly ms: number };

export type SearchProbe = {
  readonly game: string;
  readonly seeds: readonly number[];
  readonly beam: number;
  readonly cap: number;
  readonly population: {
    readonly bot: "t2";
    readonly pool: "dev" | "confirm";
    readonly difficulty: Difficulty;
    readonly chanceSamples: number;
    readonly asked: number;
    readonly commit: string | null;
    readonly measured: string;
    readonly node: string;
    /** The machine's one-minute load average at the start and the end; the times read slower under load. */
    readonly load: readonly [number, number];
  };
  readonly decisions: readonly ProbeDecision[];
  readonly summary: {
    readonly decisions: number;
    readonly expansions: Spread;
    readonly leaves: Spread;
    readonly ms: Spread;
    readonly plays: Spread;
    readonly steps: Spread;
    readonly botMs: Spread;
    readonly capHits: number;
    readonly withChance: number;
    /** With `--wide`: searches whose default best plan is worse than the wide one's, and the gaps there. */
    readonly wide?: { readonly beam: number; readonly cap: number; readonly worse: number; readonly share: number; readonly gapWhenWorse: Spread; readonly below: number; readonly capHits: number; readonly ms: Spread };
  };
};

type Pool = "dev" | "confirm";

/** `dev:0..5` is dev seeds 0 to 4. Dev seeds for work, confirm seeds to confirm, never the frozen seeds. */
export function parseSeeds(spec: string): { readonly pool: Pool; readonly seeds: readonly number[] } {
  const m = /^(dev|confirm|frozen):(\d+)\.\.(\d+)$/.exec(spec);
  if (m === null) throw new Error(`--seeds takes <pool>:<from>..<to>, the end not included, such as dev:0..5; got ${spec}`);
  const [, pool, a, b] = m;
  if (pool === "frozen") throw new Error("the frozen seeds are for review stops only; use dev seeds");
  const from = Number(a);
  const to = Number(b);
  if (to <= from) throw new Error(`--seeds ${spec} holds no seed`);
  return { pool: pool as Pool, seeds: seedsOf(pool as Pool, to - from, from) };
}

/**
 * The nodes a search expanded, read from its plans. Every node valued at depth d is a plan that ends the turn after d
 * plays; the search expands the beam's best of each depth in turn and stops at the cap. It throws, naming `at`, when
 * that walk and the search's own cap flag disagree: the count would then be wrong without a sound.
 */
export function expansionsOf(r: SearchResult, p: Pick<T2Params, "beam" | "maxNodes">, at = "expansionsOf"): { readonly expansions: number; readonly leaves: number; readonly depth: number } {
  const perDepth: number[] = [];
  for (const plan of r.plans) if (plan.end !== null) perDepth[plan.plays.length] = (perDepth[plan.plays.length] ?? 0) + 1;
  let expansions = 0;
  let capHit = false;
  for (const n of perDepth) {
    const k = Math.min(p.beam, n ?? 0);
    if (expansions + k > p.maxNodes) {
      expansions = p.maxNodes;
      capHit = true;
      break;
    }
    expansions += k;
  }
  if (capHit !== r.capHit) throw new Error(`${at}: the plans give ${expansions} expansions and cap ${capHit}, the search says cap ${r.capHit}`);
  const leaves = perDepth.reduce((a, n) => a + (n ?? 0), 0);
  return { expansions, leaves, depth: perDepth.length - 1 };
}

/** `sample` searched with beam `beam` and the cap raised by the same factor, against the default search's best value. */
export function widen(game: Game, sample: GameState, params: T2Params, beam: number, best: number): Wide {
  const cap = Math.round((params.maxNodes * beam) / params.beam);
  const t0 = performance.now();
  const r = searchTurn(game, sample, { ...params, beam, maxNodes: cap }, { steps: 0 });
  const ms = performance.now() - t0;
  const gap = r.plans[0]!.value - best;
  return { beam, cap, gap: Math.round(gap * 1e4) / 1e4, worse: gap > 1e-9, capHit: r.capHit, ms: Math.round(ms * 100) / 100 };
}

/** Searches `sample` again as T2 did for `decision`, and refuses a result that is not the bot's own search. */
export function measure(game: Game, runSeed: number, sample: GameState, decision: Decision, botMs: number, params: T2Params, wide: number | null = null): ProbeDecision {
  const seen = decision.search;
  if (seen === null) throw new Error("measure: the decision made no search");
  const root = simIn(game, sample);
  const plays = playActionsOf(root).length;
  const turn = root.enc.turn;
  const tier = root.enc.tier;
  const counter = { steps: 0 };
  const t0 = performance.now();
  const r = searchTurn(game, sample, params, counter);
  const ms = performance.now() - t0;
  if (r.plans.length !== seen.plans || r.plans[0]!.value !== seen.best || r.capHit !== seen.capHit)
    throw new Error(`seed ${runSeed} turn ${turn}: the re-run found ${r.plans.length} plans (best ${r.plans[0]!.value}, cap ${r.capHit}); the bot's search found ${seen.plans} (best ${seen.best}, cap ${seen.capHit})`);
  const x = expansionsOf(r, params, `seed ${runSeed} turn ${turn}`);
  const round = (v: number): number => Math.round(v * 100) / 100;
  const base: ProbeDecision = { seed: runSeed, turn, plays, expansions: x.expansions, leaves: x.leaves, ms: round(ms), tier, depth: x.depth, chance: r.plans.filter((p) => p.chance).length, capHit: r.capHit, steps: counter.steps, botMs: round(botMs) };
  return wide === null ? base : { ...base, wide: widen(game, sample, params, wide, r.plans[0]!.value) };
}

/** A decision at which T2 searched: the run's seed, the sample it searched, what it reported, and its wall time. */
export type Searched = { readonly seed: number; readonly sample: GameState; readonly decision: Decision; readonly botMs: number };

/** Plays whole runs on `seeds` with T2 at `params`, as the sim's harness steps them, and yields each decision where it searched. */
export function* searchDecisions(game: Game, seeds: readonly number[], difficulty: Difficulty, params: T2Params): Generator<Searched> {
  const bot = new SearchBot(game, { ...BOT_DEFAULTS, t2: params });
  for (const s of seeds) {
    bot.reset();
    let state = newRun(game, { seed: seed(s), difficulty });
    for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
      const model = publicModel(game, state);
      const t0 = performance.now();
      const decision = bot.decide(observe(game, state), model);
      const botMs = performance.now() - t0;
      if (decision.search !== null) yield { seed: s, sample: model.sample(0), decision, botMs };
      const legal = legalAction(game, state, decision.key);
      if (legal === null) throw new Error(`seed ${s}: t2 chose ${decision.key}, which is not legal`);
      const res = step(game, state, legal.action, { events: false });
      if (!res.ok) throw new Error(`seed ${s}: ${decision.key} was rejected`);
      state = res.state;
    }
  }
}

/** Measures T2's searches on `seeds` until `decisions` are measured or the seeds run out. `played` is the seeds whose runs were measured. */
export function probe(game: Game, seeds: readonly number[], o: { readonly decisions: number; readonly difficulty: Difficulty; readonly params: T2Params; readonly wide?: number; readonly onSeed?: (seed: number) => void }): { readonly decisions: ProbeDecision[]; readonly played: number[] } {
  const out: ProbeDecision[] = [];
  const played: number[] = [];
  if (o.decisions <= 0) return { decisions: out, played };
  for (const x of searchDecisions(game, seeds, o.difficulty, o.params)) {
    if (played.at(-1) !== x.seed) {
      played.push(x.seed);
      o.onSeed?.(x.seed);
    }
    out.push(measure(game, x.seed, x.sample, x.decision, x.botMs, o.params, o.wide ?? null));
    if (out.length >= o.decisions) break;
  }
  return { decisions: out, played };
}

export function summarise(ds: readonly ProbeDecision[]): SearchProbe["summary"] {
  const of = (f: (d: ProbeDecision) => number): Spread => spread(ds.map(f));
  const wides = ds.flatMap((d) => (d.wide === undefined ? [] : [d.wide]));
  const first = wides[0];
  if (first !== undefined && wides.length !== ds.length) throw new Error("summarise: some decisions were searched wide and some were not");
  const worse = wides.filter((w) => w.worse);
  const wide =
    first === undefined
      ? {}
      : { wide: { beam: first.beam, cap: first.cap, worse: worse.length, share: worse.length / wides.length, gapWhenWorse: spread(worse.map((w) => w.gap)), below: wides.filter((w) => w.gap < -1e-9).length, capHits: wides.filter((w) => w.capHit).length, ms: spread(wides.map((w) => w.ms)) } };
  return {
    decisions: ds.length,
    expansions: of((d) => d.expansions),
    leaves: of((d) => d.leaves),
    ms: of((d) => d.ms),
    plays: of((d) => d.plays),
    steps: of((d) => d.steps),
    botMs: of((d) => d.botMs),
    capHits: ds.filter((d) => d.capHit).length,
    withChance: ds.filter((d) => d.chance > 0).length,
    ...wide,
  };
}

function commit(): string | null {
  try {
    return execFileSync("git", ["rev-parse", "--short=8", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return null;
  }
}

export async function loadPack(gameId: string): Promise<Game> {
  const m = readManifest(gameId);
  return loadGame({ module: packUrl(m), export: m.pack.export });
}

async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string", default: "four-dollars" }, seeds: { type: "string", default: "dev:0..4" }, decisions: { type: "string", default: "400" }, difficulty: { type: "string", default: "hard" }, wide: { type: "string" } } });
  const { pool, seeds } = parseSeeds(values.seeds);
  const asked = Number(values.decisions);
  if (!Number.isInteger(asked) || asked < 1) throw new Error(`--decisions needs a whole number above 0, got ${values.decisions}`);
  if (values.difficulty !== "hard" && values.difficulty !== "regular") throw new Error(`--difficulty is hard or regular, got ${values.difficulty}`);
  const difficulty: Difficulty = values.difficulty;
  const params = T2_DEFAULTS;
  const wide = values.wide === undefined ? undefined : Number(values.wide);
  if (wide !== undefined && (!Number.isInteger(wide) || wide <= params.beam)) throw new Error(`--wide needs a beam wider than ${params.beam}, got ${values.wide}`);
  const m = readManifest(values.game);
  const game = await loadPack(values.game);
  const startLoad = loadavg()[0]!;
  const { decisions, played } = await withSlots(1, () => probe(game, seeds, { decisions: asked, difficulty, params, ...(wide === undefined ? {} : { wide }), onSeed: (s) => console.error(`seed ${s}`) }), { what: "delve T1 search probe" });
  const out: SearchProbe = {
    game: m.pack.export,
    seeds: played,
    beam: params.beam,
    cap: params.maxNodes,
    population: { bot: "t2", pool, difficulty, chanceSamples: params.chanceSamples, asked, commit: commit(), measured: new Date().toISOString(), node: process.version, load: [startLoad, loadavg()[0]!] },
    decisions,
    summary: summarise(decisions),
  };
  process.stdout.write(`${JSON.stringify(out, null, 1)}\n`);
  return 0;
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
