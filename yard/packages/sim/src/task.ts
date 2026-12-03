// A task: one bot configuration over a list of seeds, with content and tuning
// overrides, returning compact stats and one row per run. Plain JSON in and
// out, so the same task runs on this thread or on a worker (pool.ts), and a
// test checks the two give the same results.

import type { Difficulty, Game, Sym } from "@yard/core";
import { SYMBOLS } from "@yard/core";
import type { Bot, BotOptions, Fallible } from "./bots.ts";
import { BOT_DEFAULTS, RandomBot, SearchBot } from "./bots.ts";
import { C3_DEFAULTS, EncounterSearchBot } from "./encounter-search.ts";
import type { RunRow, Stats } from "./metrics.ts";
import { newStats } from "./metrics.ts";
import type { RunOptions } from "./harness.ts";
import { playMeasuredRun } from "./harness.ts";
import type { Overrides } from "./overrides.ts";
import { NO_OVERRIDES, applyOverrides } from "./overrides.ts";
import type { T2Params } from "./turn-search.ts";

export type BotKind = "random" | "greedy" | "t2" | "c3";

/** A bot as data. */
export type BotSpec = {
  readonly bot: BotKind;
  readonly archetype?: Sym;
  readonly omit?: readonly string[];
  readonly prefer?: readonly string[];
  readonly fallible?: Fallible;
  /** T2's search numbers (not its weights). */
  readonly t2?: Partial<Omit<T2Params, "weights">>;
  /** C3's skill dial. */
  readonly rollouts?: number;
};

/** Where a worker finds the game: a module and its export. */
export type GameRef = { readonly module: string; readonly export: string };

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

export function makeBot(game: Game, spec: BotSpec): Bot {
  const o: BotOptions = {
    ...BOT_DEFAULTS,
    t2: { ...BOT_DEFAULTS.t2, ...spec.t2 },
    variant: { archetype: spec.archetype ?? null, omit: new Set(spec.omit ?? []), prefer: new Set(spec.prefer ?? []) },
    fallible: spec.fallible ?? null,
  };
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
  }
}

const games = new Map<string, Game>();

/** Loads (once per thread) the game a task names, before overrides. */
export async function loadGame(ref: GameRef): Promise<Game> {
  const id = `${ref.module}#${ref.export}`;
  const known = games.get(id);
  if (known !== undefined) return known;
  const mod = (await import(ref.module)) as Record<string, unknown>;
  const game = mod[ref.export] as Game | undefined;
  if (game === undefined) throw new Error(`module ${ref.module} has no export ${ref.export}`);
  games.set(id, game);
  return game;
}

/** Runs a task on this thread. */
export function runTaskWith(base: Game, task: Task): TaskResult {
  const game = applyOverrides(base, task.overrides ?? NO_OVERRIDES);
  const bot = makeBot(game, task.spec);
  const stats = newStats();
  const rows: RunRow[] = [];
  for (const s of task.seeds) rows.push(playMeasuredRun(game, s, bot, stats, { difficulty: task.difficulty, cap: task.cap ?? 20_000, tier0: task.tier0 ?? "off" }));
  return { stats, rows };
}

export async function runTask(task: Task): Promise<TaskResult> {
  return runTaskWith(await loadGame(task.game), task);
}
