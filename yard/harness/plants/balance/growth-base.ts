// A growth measure's result for any game (`balance.growth-pays`'s plant and its tests): the four drafters and the
// next cards' arms, each run's standing at act 1's end drawn from the seed, so a plant reads the same every time.

import { contentHash } from "../../../packages/core/src/index.ts";
import type { ArmResult } from "../../../packages/discover/src/census.ts";
import { growthArms } from "../../../packages/discover/src/growth.ts";
import type { GrowthMeasured } from "../../../packages/discover/src/growth.ts";
import { rng } from "../../../packages/discover/src/stats.ts";
import { aggOf } from "../content/census-base.ts";
import type { Game } from "../../checks/types.ts";

const RUNS = 120;

/** Each arm's runs: at act 1's end `fights` won and health drawn around `share` of the most, by arm id's last part. */
export function soundGrowth(game: Game, gameId: string, at: Readonly<Record<string, number>>): GrowthMeasured {
  const arms: ArmResult[] = growthArms("strongest", {}, ["a", "b", "c", "d", "e"]).map((arm) => {
    const what = arm.id.slice("strongest:".length);
    const lift = at[what] ?? 0;
    const draw = rng(31);
    const runs = Array.from({ length: RUNS }, (_, i) => {
      const fights = 5;
      const hp = Math.max(0, Math.min(80, 40 + 80 * lift + 20 * (draw() + draw() - 1)));
      const alive = hp > 0;
      return { seed: 1_000_000 + i, result: alive ? ("won" as const) : ("lost" as const), act: 1, fights, score: fights + hp / 80, acts: [{ act: 1, raises: 0, gold: 0, hp, maxHp: 80, fights }], bosses: alive ? [1] : [] };
    });
    return { arm, runs, agg: aggOf({ meet: [{ act: 1, turns: 100, met: Math.round(50 - 30 * (what === "draft:none" ? 0 : 1)) }] }) };
  });
  return {
    tool: "discover:growth",
    game: gameId,
    contentHash: contentHash(game.content),
    engineHash: "planted",
    playerHash: "planted",
    difficulty: "hard",
    players: [{ name: "strongest", what: "the strongest player", spec: { bot: "t2" } }],
    seeds: { pool: "dev", from: 0, runs: RUNS },
    deck: [],
    act: 1,
    table: "planted",
    live: ["a", "b", "c", "d", "e"],
    engine: ["a"],
    arms,
    spent: { runs: arms.length * RUNS, threadHours: 0 },
  };
}
