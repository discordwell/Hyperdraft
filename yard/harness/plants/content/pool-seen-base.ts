// A pool census for any game, sound or planted (`balance.pool-seen` and `content.pool-seen-census`, their plants and
// tests). Its readings name no card: a sound one shows a given uncommon in half the runs and a given rare or relic in
// two of five, as the reference game's do; a plant lifts one group over the line or adds a named slot.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { PoolSeenMeasured, SeenReading, SeenSlot } from "../../../packages/discover/src/pool-seen.ts";
import { poolFor } from "../../../packages/discover/src/pool-seen.ts";
import { LIMITS } from "../../targets.ts";
import type { Ctx, Game } from "../../checks/types.ts";

/** A group's reading at a chance of `chance` from a pool of `pool`, the rest following from an even draw. */
export function readingAt(pool: number, chance: number): SeenReading {
  const offers = Math.round((Math.log(1 - chance) / Math.log(1 - 1 / pool)) * 100) / 100;
  return { pool, offers, bySource: { normal: offers }, distinct: Math.round(pool * chance * 100) / 100, chance, chanceMin: Math.max(0, chance - 0.05), chanceMax: Math.min(1, chance + 0.05), chanceAct1: Math.round(chance * 0.45 * 1000) / 1000, closed: chance, closedByOffer: chance, repeats: 0.3, twice: 0.9, alike: Math.round(chance * chance * 1000) / 1000, poolForLine: poolFor(offers, LIMITS["pool.count-on-line"].value), poolForReference: null };
}

export type PoolSeenPlant = { readonly cards?: Partial<Record<"common" | "uncommon" | "rare", number>>; readonly relics?: Partial<Record<"other" | "boss", number>>; readonly slots?: readonly SeenSlot[] };

export function soundPoolSeen(game: Game, gameId: string, plant: PoolSeenPlant = {}): PoolSeenMeasured {
  return {
    tool: "discover:pool-seen",
    game: gameId,
    contentHash: contentHash(game.content),
    engineHash: "planted",
    playerHash: "planted",
    difficulty: "hard",
    players: [{ name: "greedy", what: "the greedy rung" }],
    seeds: { pool: "dev", from: 0, runs: 300 },
    help: { floor: 0.3, fightTurns: 60, revivedPerRun: 1, closedPerRun: 0 },
    whole: 300,
    ends: { won: 300 },
    acts: 3,
    cards: { common: readingAt(20, plant.cards?.common ?? 0.9), uncommon: readingAt(36, plant.cards?.uncommon ?? 0.5), rare: readingAt(16, plant.cards?.rare ?? 0.4) },
    relics: { other: readingAt(40, plant.relics?.other ?? 0.4), boss: readingAt(12, plant.relics?.boss ?? 0.4) },
    slots: plant.slots ?? [],
    perCard: [],
    perRelic: [],
    spent: { runs: 300, threadHours: 0 },
  };
}

/** Writes a pool census where the checks read it, in a plant's own runs folder, and points the context there. */
export function plantPoolSeen(ctx: Ctx, plant: string, result: PoolSeenMeasured): Ctx {
  const runs = join(ctx.root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  const file = join(runs, ctx.gameId, "lab", "pool-seen.json");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(result));
  return { ...ctx, plant, runs };
}
