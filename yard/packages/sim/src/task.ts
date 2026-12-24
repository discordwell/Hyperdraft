// A task: one bot configuration over a list of seeds, with content and tuning
// overrides, returning compact stats and one row per run. Plain JSON in and
// out, so the same task runs on this thread or on a worker (pool.ts), and a
// test checks the two give the same results.

import type { Difficulty, Game, Sym } from "@yard/core";
import { SYMBOLS, withNamedTuning } from "@yard/core";
import type { Bot, BotOptions } from "./bots.ts";
import { BOT_DEFAULTS, BossSearchBot, RandomBot, SearchBot } from "./bots.ts";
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
import { livesAt, namedTable, tableFor } from "./own-table.ts";
import { LINE_WEIGHTS, RUN_TABLE, checkLine, loadTable } from "./run-policy.ts";
import type { LookaheadParams } from "./lookahead.ts";
import { LOOKAHEAD_DEFAULTS, LookaheadBot } from "./lookahead.ts";
import { RandomRoute } from "./route-gain.ts";
import type { OfferRule } from "./offers.ts";
import { OfferRuleBot } from "./offers.ts";
import { WatchedBot, widerSpec } from "./player-cause.ts";
import { FirstTimer } from "./first-timer.ts";
import type { HabitsName } from "./habits.ts";
import { HabitBot } from "./habits.ts";
import type { RouteName, RouteNumbers } from "./route-price.ts";
import { PricedRoute } from "./route-price.ts";
import type { DraftSpec } from "./drafter.ts";
import { makeDrafter } from "./drafter.ts";
import type { RunSearchParams } from "./run-search.ts";
import { RUN_SEARCH_DEFAULTS, RunSearchBot } from "./run-search.ts";
import type { RunLogTarget } from "./runlog.ts";
import { harnessRecorder, writeRunLog } from "./runlog.ts";

/**
 * `first`: the first-time player (first-timer.ts), every card it can play, its turn's end and run as G1's. `rs`: T2
 * (with `bossC3` where given) whose route is the route chain's on trials (run-search.ts).
 */
export type BotKind = "random" | "greedy" | "t2" | "c3" | "p4" | "first" | "rs";

/** A bot as data. */
export type BotSpec = {
  readonly bot: BotKind;
  readonly archetype?: Sym;
  /** A line arm (run-policy.ts lineBonus): a line of the game, or "even". */
  readonly line?: string;
  readonly omit?: readonly string[];
  readonly prefer?: readonly string[];
  /** Study upgrades these first: card ids, or a card type ("attack"); the run policy's order among them and after them (tune-damage-census's forced builds). */
  readonly upgradeFirst?: readonly string[];
  /** T2's search numbers (not its weights). */
  readonly t2?: Partial<Omit<T2Params, "weights">>;
  /** C3's skill dial. */
  readonly rollouts?: number;
  /**
   * A boss's fight played by C3 with these numbers, every other one by the bot (T2 only; bots.ts BossSearchBot): the
   * reference's look past the one enemy turn its leaf sees, where a boss's threat comes later (the check, 2026-12-12).
   */
  readonly bossC3?: { readonly width: number; readonly rollouts: number; readonly horizon: number };
  /** EVAL_WEIGHTS overrides by dotted path ("enemyHp", "enemyStatus.grit"). */
  readonly eval?: Readonly<Record<string, number>>;
  /** EvalWeights.wish: what a win is worth for each of a number a module shows. */
  readonly wish?: Readonly<Record<string, number>>;
  /** EvalWeights.unless: what a win is worth less where such a number is 0. */
  readonly unless?: Readonly<Record<string, number>>;
  /** Run policy weight overrides by name (policy/run-policy.json's `weights`). */
  readonly run?: Readonly<Record<string, number>>;
  /** A run policy table to play by in place of the default (a file `pnpm sim:fit` wrote). */
  readonly policy?: string;
  /** P4's lookahead numbers. */
  readonly lookahead?: Partial<LookaheadParams>;
  /** The run search's numbers (`rs`). */
  readonly runSearch?: Partial<RunSearchParams>;
  /** On a map, goes on along a path at random (route-gain.ts `RandomRoute`), everything else as the bot would. */
  readonly route?: { readonly salt: number };
  /** Its ways steered by the price of the fights on them, by these numbers of its own runs (route-price.ts), everything else as the bot would. */
  readonly priced?: { readonly route: RouteName; readonly numbers: RouteNumbers };
  /**
   * Each turn the searching player searched is read again by a search `width` times as wide on the same sample, and a
   * turn it beat by more than `margin` HP is kept (player-cause.ts WatchedBot; RunRow.watch). The plays are unchanged.
   * `every`: one turn in that many is read, chosen by the public state (a wide search a turn is dear where a turn has
   * plays: the first game's at five times the beam took minutes a run).
   */
  readonly watch?: { readonly width: number; readonly margin: number; readonly every?: number };
  /** A strong person's habits laid on top of the player (habits.ts). */
  readonly habits?: HabitsName;
  /** The salt of the habits' rolls (`full`): one seed plays another way with another. Absent: 17. */
  readonly habitsSalt?: number;
  /** Who takes a card at a reward, in the run policy's place (drafter.ts): none, the first offered, at random, or by a lift table. */
  readonly draft?: DraftSpec;
  /** An offer a module lets the player leave: taken every time, or left every time (offers.ts). Absent: the player weighs it. */
  readonly offers?: OfferRule;
  /**
   * The player removes no card at the Fence (the deck changes only as the drafter says), and prices a Fence visit with
   * no removal. Absent: it prices the removal the Fence may make (core `removableAt`).
   */
  readonly removesNone?: true;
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
  /** Write each run's log here (BRIEF 5.13; runlog.ts). */
  readonly runlog?: RunLogTarget;
};

export type TaskResult = { readonly stats: Stats; readonly rows: readonly RunRow[] };

export function isArchetype(s: string): s is Sym {
  return (SYMBOLS as readonly string[]).includes(s);
}

const tables = new Map<string, PolicyTable>();

/**
 * The run policy table a spec plays `game` by: its `policy` file (read once per thread; refused when it is another
 * game's), or the one that is this game's (own-table.ts). With no game, the file unchecked or the shipped table.
 */
export function tableOf(spec: BotSpec, game?: Game): PolicyTable {
  if (spec.policy === undefined) return game === undefined ? RUN_TABLE : tableFor(game);
  let t = tables.get(spec.policy);
  if (t === undefined) tables.set(spec.policy, (t = loadTable(spec.policy)));
  return game === undefined ? t : namedTable(game, spec.policy, t);
}

/** The options a spec builds a bot with: its search numbers, variant and weights, those of the game it plays when given. */
export function botOptions(spec: BotSpec, game?: Game): BotOptions {
  const table = tableOf(spec, game);
  return {
    ...BOT_DEFAULTS,
    t2: { ...BOT_DEFAULTS.t2, ...spec.t2, weights: { ...withNumbers(EVAL_WEIGHTS, spec.eval), wish: spec.wish ?? {}, unless: spec.unless ?? {} } },
    run: { weights: withNumbers(spec.line === undefined ? table.weights : { ...table.weights, ...LINE_WEIGHTS }, spec.run), rates: table.rates, ...(spec.policy === undefined ? { deckOverrides: spec.run ?? {} } : {}), ...(spec.removesNone === true ? { removesNone: true } : {}), ...(table.readsDeck === true ? { readsDeck: true } : {}) },
    variant: { archetype: spec.archetype ?? null, omit: new Set(spec.omit ?? []), prefer: new Set(spec.prefer ?? []), upgradeFirst: new Set(spec.upgradeFirst ?? []), ...(spec.line === undefined ? {} : { line: spec.line }) },
  };
}

export function makeBot(game: Game, spec: BotSpec): Bot {
  if (spec.line !== undefined) checkLine(game, spec.line);
  // First, so the habits sit on whatever player the rest of the spec makes.
  if (spec.habits !== undefined) {
    const { habits, habitsSalt, ...own } = spec;
    return new HabitBot(game, makeBot(game, own), habits, { make: (g) => makeBot(g, own), salt: habitsSalt ?? 17 });
  }
  if (spec.offers !== undefined) {
    const { offers, ...own } = spec;
    const o = botOptions(own, game);
    return new OfferRuleBot(game, makeBot(game, own), offers, { run: o.run, variant: o.variant });
  }
  if (spec.route !== undefined) {
    const { route, ...own } = spec;
    return new RandomRoute(makeBot(game, own), route.salt);
  }
  if (spec.priced !== undefined) {
    const { priced, ...own } = spec;
    return new PricedRoute(game, makeBot(game, own), priced.numbers, priced.route);
  }
  const o: BotOptions = { ...botOptions(spec, game), draft: spec.draft === undefined ? null : makeDrafter(game, spec.draft) };
  if (spec.watch !== undefined && (spec.bot === "t2" || spec.bot === "greedy" || spec.bot === "p4")) {
    const wider = botOptions(widerSpec(spec, spec.watch.width), game).t2;
    const inner = spec.bot === "p4" ? new LookaheadBot(game, o, lookaheadParams(spec.lookahead)) : new SearchBot(game, o, spec.bot === "greedy");
    const watched = new WatchedBot(game, inner, spec.bot === "greedy" ? { ...wider, maxNodes: 1, chanceSamples: 0, beam: spec.watch.width } : wider, spec.watch.margin, spec.watch.every ?? 1);
    // The reference's boss fights stay C3's (its plays unchanged by the watch); the turns read are T2's.
    return spec.bot === "t2" ? withBossSearch(game, o, spec, watched) : watched;
  }
  switch (spec.bot) {
    case "random":
      return new RandomBot();
    case "greedy":
      return new SearchBot(game, o, true);
    case "t2":
      return withBossSearch(game, o, spec, new SearchBot(game, o));
    case "c3": {
      const p = C3_DEFAULTS(o.t2);
      return new EncounterSearchBot(game, o, spec.rollouts === undefined ? p : { ...p, rollouts: spec.rollouts });
    }
    case "p4":
      return new LookaheadBot(game, o, lookaheadParams(spec.lookahead));
    case "first":
      return new FirstTimer(game, new SearchBot(game, o, true));
    case "rs":
      return new RunSearchBot(game, withBossSearch(game, o, spec, new SearchBot(game, o)), o, { ...RUN_SEARCH_DEFAULTS, ...spec.runSearch });
  }
}

/** `t2`, with a boss's fight played by C3 when the spec says so (BotSpec.bossC3). */
function withBossSearch(game: Game, o: BotOptions, spec: BotSpec, t2: Bot): Bot {
  return spec.bossC3 === undefined ? t2 : new BossSearchBot(game, t2, new EncounterSearchBot(game, o, { ...C3_DEFAULTS(o.t2), ...spec.bossC3 }));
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
    livesAt(game, ref.module);
  }
  return ref.tuning === undefined ? game : withNamedTuning(game, ref.tuning);
}

/** Runs a task on this thread. */
export function runTaskWith(base: Game, task: Task): TaskResult {
  const game = applyOverrides(base, task.overrides ?? NO_OVERRIDES);
  const bot = makeBot(game, task.spec);
  const stats = newStats();
  const rows: RunRow[] = [];
  for (const s of task.seeds) {
    const o: RunOptions = { difficulty: task.difficulty, cap: task.cap ?? 20_000, tier0: task.tier0 ?? "off", relics: task.overrides?.relics ?? [], cards: task.overrides?.cards ?? [] };
    const target = task.runlog;
    if (target === undefined) {
      rows.push(playMeasuredRun(game, s, bot, stats, o));
      continue;
    }
    const rec = harnessRecorder(game, s, o, { kind: "bot", name: target.who }, { commit: target.commit, overrides: task.overrides ?? NO_OVERRIDES });
    rows.push(playMeasuredRun(game, s, bot, stats, { ...o, onStep: rec.onStep }));
    const lines = rec.finish();
    if (lines !== null) writeRunLog(target.dir, lines);
  }
  return { stats, rows };
}

export async function runTask(task: Task): Promise<TaskResult> {
  return runTaskWith(await loadGame(task.game), task);
}
