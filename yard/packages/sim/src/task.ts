// A task: one bot configuration over a list of seeds, with content and tuning
// overrides, returning compact stats and one row per run. Plain JSON in and
// out, so the same task runs on this thread or on a worker (pool.ts), and a
// test checks the two give the same results.

import type { Difficulty, Game, Sym } from "@yard/core";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { SYMBOLS, defaultTuning, tuningOf, withNamedTuning } from "@yard/core";
import type { Bot, BotOptions, Fallible, RunSpread } from "./bots.ts";
import { BOT_DEFAULTS, RandomBot, SearchBot } from "./bots.ts";
import { C3_DEFAULTS, EncounterSearchBot } from "./encounter-search.ts";
import type { RunRow, Stats } from "./metrics.ts";
import { newStats } from "./metrics.ts";
import type { RunOptions } from "./harness.ts";
import { playMeasuredRun } from "./harness.ts";
import type { Overrides } from "./overrides.ts";
import { NO_OVERRIDES, applyOverrides, withNumbers } from "./overrides.ts";
import type { T2Params } from "./turn-search.ts";
import { EVAL_WEIGHTS } from "./eval.ts";
import type { PolicyTable } from "./policy.ts";
import { RUN_TABLE, loadTable } from "./run-policy.ts";
import type { LookaheadParams } from "./lookahead.ts";
import { LOOKAHEAD_DEFAULTS, LookaheadBot } from "./lookahead.ts";

export type BotKind = "random" | "greedy" | "t2" | "c3" | "p4";

/** A bot as data. */
export type BotSpec = {
  readonly bot: BotKind;
  readonly archetype?: Sym;
  readonly omit?: readonly string[];
  readonly prefer?: readonly string[];
  /** Study upgrades these first: card ids, or a card type ("attack"); the run policy's order among them and after them (tune-damage-census's forced builds). */
  readonly upgradeFirst?: readonly string[];
  readonly fallible?: Fallible;
  readonly spread?: RunSpread;
  /** T2's search numbers (not its weights). */
  readonly t2?: Partial<Omit<T2Params, "weights">>;
  /** C3's skill dial. */
  readonly rollouts?: number;
  /** EVAL_WEIGHTS overrides by dotted path ("enemyHp", "enemyStatus.grit"). */
  readonly eval?: Readonly<Record<string, number>>;
  /** Run policy weight overrides by name (policy/run-policy.json's `weights`). */
  readonly run?: Readonly<Record<string, number>>;
  /** A run policy table to play by in place of the default (a file `pnpm sim:fit` wrote). */
  readonly policy?: string;
  /** P4's lookahead numbers. */
  readonly lookahead?: Partial<LookaheadParams>;
};

/** Where a worker finds the game: a module, its export, and the named tuning to play it under (absent: the export's own). */
export type GameRef = { readonly module: string; readonly export: string; readonly tuning?: string };

export const NOIR: GameRef = { module: "@yard/content-noir", export: "noir" };

export type Task = {
  readonly game: GameRef;
  readonly spec: BotSpec;
  readonly seeds: readonly number[];
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
  /** Actions before a run counts as capped. */
  readonly cap?: number;
  /** Tier 0 checks on every step (harness.ts RunOptions). */
  readonly tier0?: RunOptions["tier0"];
};

export type TaskResult = { readonly stats: Stats; readonly rows: readonly RunRow[] };

export function isArchetype(s: string): s is Sym {
  return (SYMBOLS as readonly string[]).includes(s);
}

const tables = new Map<string, PolicyTable>();

/**
 * The run policy table a spec plays by: its `policy` file (read once per thread); else, for a game under a named
 * tuning other than the default, that tuning's own table when one was fitted (policy/run-policy.<name>.json, BRIEF
 * 5.11: each tuning's cards are worth what they are worth there); else the default.
 */
export function tableOf(spec: BotSpec, game?: Game): PolicyTable {
  const name = spec.policy ?? (game === undefined ? undefined : tunedTableName(game));
  if (name === undefined) return RUN_TABLE;
  let t = tables.get(name);
  if (t === undefined) tables.set(name, (t = loadTable(name)));
  return t;
}

/** The name of a named tuning's own run policy table in policy/, if the game is under one that has a table. */
export function tunedTableName(game: Game): string | undefined {
  const name = tuningOf(game);
  if (name === null || name === defaultTuning(game)) return undefined;
  const table = `run-policy.${name}`;
  return existsSync(fileURLToPath(new URL(`../policy/${table}.json`, import.meta.url))) ? table : undefined;
}

/** The options a spec builds a bot with: its search numbers, weights, variant and fallibility; `game` picks a tuning's table. */
export function botOptions(spec: BotSpec, game?: Game): BotOptions {
  const table = tableOf(spec, game);
  return {
    ...BOT_DEFAULTS,
    t2: { ...BOT_DEFAULTS.t2, ...spec.t2, weights: withNumbers(EVAL_WEIGHTS, spec.eval) },
    run: { weights: withNumbers(table.weights, spec.run), rates: table.rates },
    variant: { archetype: spec.archetype ?? null, omit: new Set(spec.omit ?? []), prefer: new Set(spec.prefer ?? []), upgradeFirst: new Set(spec.upgradeFirst ?? []) },
    fallible: spec.fallible ?? null,
    spread: spec.spread ?? null,
  };
}

export function makeBot(game: Game, spec: BotSpec): Bot {
  const o = botOptions(spec, game);
  switch (spec.bot) {
    case "random":
      return new RandomBot();
    case "greedy":
      return new SearchBot(game, o, true);
    case "t2":
      return new SearchBot(game, o);
    case "c3": {
      const p = C3_DEFAULTS(o.t2);
      return new EncounterSearchBot(game, o, spec.rollouts === undefined ? p : { ...p, rollouts: spec.rollouts });
    }
    case "p4":
      return new LookaheadBot(game, o, lookaheadParams(spec.lookahead));
  }
}

export function lookaheadParams(over: Partial<LookaheadParams> | undefined): LookaheadParams {
  return { ...LOOKAHEAD_DEFAULTS, ...over, rollout: { ...LOOKAHEAD_DEFAULTS.rollout, ...over?.rollout } };
}

const games = new Map<string, Game>();

/** Loads (once per thread) the game a task names, under the ref's tuning, before overrides. */
export async function loadGame(ref: GameRef): Promise<Game> {
  const id = `${ref.module}#${ref.export}`;
  let game = games.get(id);
  if (game === undefined) {
    const mod = (await import(ref.module)) as Record<string, unknown>;
    game = mod[ref.export] as Game | undefined;
    if (game === undefined) throw new Error(`module ${ref.module} has no export ${ref.export}`);
    games.set(id, game);
  }
  return ref.tuning === undefined ? game : withNamedTuning(game, ref.tuning);
}

/** Runs a task on this thread. */
export function runTaskWith(base: Game, task: Task): TaskResult {
  const game = applyOverrides(base, task.overrides ?? NO_OVERRIDES);
  const bot = makeBot(game, task.spec);
  const stats = newStats();
  const rows: RunRow[] = [];
  for (const s of task.seeds) rows.push(playMeasuredRun(game, s, bot, stats, { difficulty: task.difficulty, cap: task.cap ?? 20_000, tier0: task.tier0 ?? "off", relics: task.overrides?.relics ?? [], cards: task.overrides?.cards ?? [] }));
  return { stats, rows };
}

export async function runTask(task: Task): Promise<TaskResult> {
  return runTaskWith(await loadGame(task.game), task);
}
