// A sound dud census for any game, and the planted ones made from it (`content.dud-census`'s plants and its tests). The
// result names the game's own offered cards, so a plant runs on whatever game it is given: two players, a starter
// that wins about half its runs, a place that costs half a fight, and every card paying between half a fight and one
// and a half over a card never played. Each run's score is drawn from the seed, so a plant reads the same every time.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { ArmAgg, ArmResult, CensusArm, CensusRun } from "../../../packages/discover/src/census.ts";
import { CENSUS_DEAD, emptyAgg } from "../../../packages/discover/src/census.ts";
import type { CensusMeasured } from "../../../packages/discover/src/census-read.ts";
import { armId } from "../../../packages/discover/src/census-read.ts";
import { rng } from "../../../packages/discover/src/stats.ts";
import type { Ctx, Game } from "../../checks/types.ts";

export const RUNS = 120;
export const PLAYERS = ["strongest", "expert"] as const;

/** Runs of an arm: a score of `mean` and a spread of one fight, from `seed`; `raises` at act 1's end. */
export function runsOf(mean: number, seed: number, raises = 2, gold = 50, actFights = 4): CensusRun[] {
  const draw = rng(seed);
  return Array.from({ length: RUNS }, (_, i) => {
    const score = Math.max(0, mean + (draw() + draw() + draw() - 1.5));
    const won = score >= 12;
    return { seed: 1_000_000 + i, result: won ? "won" : "lost", act: won ? 3 : 2, fights: Math.floor(score), score: Math.round(score * 1000) / 1000, acts: [{ act: 1, raises, gold, hp: 40, maxHp: 80, fights: actFights }], bosses: won ? [1, 2, 3] : [1] };
  });
}

/** An arm's readings: fights of six turns at most, `card` in the first hand as often as an even deal gives. */
export function aggOf(over: Partial<ArmAgg> = {}, card = ""): ArmAgg {
  return { ...emptyAgg(), fights: 600, first: { [card]: { with: 150, even: 150 } }, dealt: [60, 60, 60, 60, 60, 60].map((x) => x * 100), reach: [100, 100, 100, 100, 100, 100], lengths: [0, 0, 300, 200, 100], ...over };
}

/** `grown`: its pay in the deck the census's table drafter grows (an arm against the grown dead card's). */
export type CardPlant = { readonly pay?: number; readonly raises?: number; readonly actFights?: number; readonly route?: number; readonly agg?: Partial<ArmAgg>; readonly asAny?: number; readonly grown?: number };

/** The sound census on the game's offered cards; `of(card, player, i)` changes one card's arm for one player. */
export async function soundCensus(game: Game, gameId: string, of: (card: string, player: string, i: number) => CardPlant | null = () => null): Promise<CensusMeasured> {
  const { rewardPool, startOf } = await import("../../../packages/discover/src/index.ts");
  const offered = rewardPool(game);
  const defs = game.content.cards as Readonly<Record<string, { readonly name: string }>>;
  const arm = (player: string, what: string, added: readonly string[], dealAny: readonly string[] = []): CensusArm => ({ id: armId(player, what), player, added, draft: "none", dealAny });
  const arms: ArmResult[] = [];
  PLAYERS.forEach((p, pi) => {
    // A sound census is read where its players win: the starter wins about half its runs (score 12 or more), so the
    // census is trusted (measure.least-wins; it read every arm as a loss before, as the second game's build did).
    const base = 12;
    arms.push({ arm: arm(p, "base", []), runs: runsOf(base, 7 + pi), agg: aggOf() });
    arms.push({ arm: arm(p, "dead", [CENSUS_DEAD]), runs: runsOf(base - 0.5, 7 + pi), agg: aggOf() });
    offered.forEach((c, i) => {
      const pl = of(c, p, i);
      const pay = pl?.pay ?? 0.5 + (i % 5) * 0.25;
      arms.push({ arm: arm(p, `card:${c}`, [c]), runs: runsOf(base - 0.5 + pay, 7 + pi, pl?.raises ?? 2, 50, pl?.actFights ?? 4), agg: aggOf(pl?.agg ?? {}, c) });
      if (pl?.asAny !== undefined && pi === 0) arms.push({ arm: arm(p, `card:${c}:dealt-any`, [c], [c]), runs: runsOf(base - 0.5 + pl.asAny, 7 + pi), agg: aggOf() });
      if (pl?.grown !== undefined && pi === 0) {
        if (!arms.some((a) => a.arm.id === armId(p, "grown:dead"))) arms.push({ arm: { ...arm(p, "grown:dead", [CENSUS_DEAD]), draft: { table: {} } }, runs: runsOf(base, 11), agg: aggOf() });
        arms.push({ arm: { ...arm(p, `card:${c}:grown`, [c]), draft: { table: {} } }, runs: runsOf(base + pl.grown, 11), agg: aggOf() });
      }
      if (pl?.route !== undefined && pi === 0) {
        arms.push({ arm: arm(p, `route:pair:${c}:with`, [c, "a partner"]), runs: runsOf(base + pl.route, 9), agg: aggOf() });
        arms.push({ arm: arm(p, `route:pair:${c}:dead`, [CENSUS_DEAD, "a partner"]), runs: runsOf(base, 9), agg: aggOf() });
      }
    });
  });
  return {
    tool: "discover:census",
    game: gameId,
    contentHash: contentHash(game.content),
    engineHash: "planted",
    playerHash: "planted",
    difficulty: "hard",
    players: PLAYERS.map((name) => ({ name, what: `the ${name} player`, spec: { bot: "t2" as const } })),
    seeds: { pool: "dev", from: 0, runs: RUNS },
    starter: [...new Set(startOf(game, "hard").build.deck.map(([c]) => c))],
    deck: startOf(game, "hard").build.deck.map(([c]) => c),
    cards: offered.map((c) => ({ card: c, name: defs[c]?.name ?? c })),
    engine: [],
    arms,
    spent: { runs: arms.length * RUNS, threadHours: 0 },
  };
}

/** Writes a result where the checks read it, in a plant's own runs folder, and points the context there. */
export function plantLab(ctx: Ctx, plant: string, tool: "census" | "growth" | "boss", result: unknown): Ctx {
  const runs = join(ctx.root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  const file = join(runs, ctx.gameId, "lab", `${tool}.json`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(result));
  return { ...ctx, plant, runs };
}
