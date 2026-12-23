// What the measures of whole runs by arm (census.ts) share: the players they are played by, the starter's engine, an
// arm's id, what a measure asks of its arms, and a chunk's job. The names say "census" as census.ts's do.

import type { BotSpec, GameRef } from "@yard/sim";
import { chunk, seedsOf } from "@yard/sim";
import type { Difficulty, Game } from "@yard/core";
import type { ArmAgg, ArmResult, CensusArm, CensusChunk, CensusJob } from "./census.ts";
import { emptyAgg, mergeAgg } from "./census.ts";
import type { ArmStander } from "./arm-standing.ts";
import type { MeasureBudget, BudgetRead, Sampled } from "./breadth.ts";
import type { Pool } from "./pool.ts";
import type { Est } from "./stats.ts";
import { moduleScalesOf, scalersOf, touching } from "./scalers.ts";

export type CensusPlayer = { readonly name: string; readonly what: string; readonly spec: BotSpec };

/** The starter's engine: its scalers by the modules' statement and the starter's cards that touch what they count. */
export function engineOf(game: Game, starter: readonly string[]): string[] {
  const scales = moduleScalesOf(game);
  const sc = scalersOf(game, starter, scales).scalers.filter((s) => s.kind === "card");
  const counts = [...new Set(sc.flatMap((s) => s.reads))];
  return [...new Set([...sc.map((s) => s.id), ...touching(game, starter, counts, scales)])].sort();
}

/** An arm's id: the player, and what it is. */
export const armId = (player: string, what: string): string => `${player}:${what}`;

export type CensusInput = {
  readonly pool: Pool;
  readonly ref: GameRef;
  readonly difficulty: Difficulty;
  readonly runs: number;
  readonly seedPool: "dev" | "confirm";
  readonly from: number;
  /** Runs a job. */
  readonly per: number;
  readonly engine: readonly string[];
  /** Keeps each arm of the result this one replaces where what it rests on stands (arm-standing.ts); absent, plays all. */
  readonly stand?: ArmStander;
  /** The first pass's runs an arm (breadth.ts; LIMITS `measure.first-pass`); absent, every arm is played to `runs` at once. */
  readonly first?: number;
  /** The measure's budget of thread-seconds (breadth.ts); absent, no budget. */
  readonly budget?: MeasureBudget | null;
  /** Told the arms after every pass and at the end, with what the budget read. */
  readonly onPass?: (arms: readonly Sampled[], read: BudgetRead) => void;
  readonly log: (line: string) => void;
};

/** A deck a game states for one of its routes: its name and its cards, the scalers and the partners that feed them. */
export type CensusRoute = { readonly id: string; readonly cards: readonly string[] };

/**
 * The route decks a game states (`censusRoutes` in its players/census.ts), read at the boundary: each id once, each
 * card one of the game's own. A game states a route's cards as its deck adds them to the starter, copies and all. The
 * per-card census read them; since it went (2026-12-22) only the games' own tests do.
 */
export function statedRoutesOf(raw: unknown, defs: Readonly<Record<string, unknown>>): CensusRoute[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new Error("censusRoutes is a list of { id, cards } (packages/discover/src/census-read.ts CensusRoute)");
  const seen = new Set<string>();
  return raw.map((r: unknown, i) => {
    const o = (typeof r === "object" && r !== null ? r : {}) as { readonly id?: unknown; readonly cards?: unknown };
    if (typeof o.id !== "string" || o.id === "" || /:/.test(o.id) || seen.has(o.id)) throw new Error(`censusRoutes[${i}]: 'id' is a name of its own with no colon`);
    seen.add(o.id);
    if (!Array.isArray(o.cards) || o.cards.length === 0 || !o.cards.every((c) => typeof c === "string" && defs[c] !== undefined)) throw new Error(`censusRoutes[${i}] (${o.id}): 'cards' lists the game's own card ids`);
    return { id: o.id, cards: o.cards as string[] };
  });
}

/** A chunk's job: the arm's runs on `seeds`. */
export const censusJobOf = (x: Pick<CensusInput, "ref" | "difficulty" | "engine">, a: { readonly arm: CensusArm; readonly bot: BotSpec }, seeds: readonly number[]): CensusJob => ({ game: x.ref, bot: a.bot, difficulty: x.difficulty, arm: a.arm, seeds, engine: x.engine });

/** Plays the arms whole through the pool (each chunk kept in its cache): their runs in seed order, their readings summed. */
export async function playArms(x: Pick<CensusInput, "pool" | "ref" | "difficulty" | "runs" | "seedPool" | "from" | "per" | "engine">, arms: readonly { readonly arm: CensusArm; readonly bot: BotSpec }[]): Promise<ArmResult[]> {
  const seeds = seedsOf(x.seedPool, x.runs, x.from);
  const blocks = chunk(seeds, Math.max(1, x.per));
  const jobs = arms.flatMap((a) => blocks.map((s) => censusJobOf(x, a, s)));
  const out: CensusChunk[] = await x.pool.all("census", jobs);
  return arms.map((a, i) => {
    const mine = out.slice(i * blocks.length, (i + 1) * blocks.length);
    return { arm: a.arm, runs: mine.flatMap((c) => c.runs), agg: mine.reduce((s: ArmAgg, c) => mergeAgg(s, c.agg), emptyAgg()) };
  });
}

const f2 = (x: number): string => `${x >= 0 ? "+" : ""}${x.toFixed(2)}`;
export const est = (e: Est, f: (x: number) => string = f2): string => `${f(e.mean)} [${f(e.lo)}, ${f(e.hi)}]`;
