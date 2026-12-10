// A map whose route makes no difference (BRIEF 5.27, in spirit): the route gain's result with the planned and the
// random arms the same, run for run (a gain of 0 in runs won and in health). `content.route-gain` must fail it.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { RouteGainMeasured } from "../../../packages/sim/src/route-gain.ts";
import type { Ctx, Game, Plant } from "../../checks/types.ts";
import { LIMITS } from "../../targets.ts";
import { withMap } from "./map-base.ts";

/** A route gain result for `game`, its runs, wins and gains as given, written where the band reads it in a plant's runs folder. */
export function plantRouteGain(game: Game, ctx: Ctx, plant: string, gain: RouteGainMeasured["gain"]): Ctx {
  const runs = join(ctx.root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  const file = join(runs, ctx.gameId, "lab", "route-gain.json");
  mkdirSync(dirname(file), { recursive: true });
  const m: RouteGainMeasured = { tool: "sim:route-gain", game: ctx.gameId, contentHash: contentHash(game.content), difficulty: "hard", player: "a planted player", seeds: `dev[0..${gain.runs})`, gain };
  writeFileSync(file, JSON.stringify(m));
  return { ...ctx, plant, runs };
}

const plant: Plant = {
  id: "content.route-idle",
  rows: ["B5.27-route-matters"],
  what: "a map whose planned route wins no more than a random one and arrives no healthier",
  async make(game, ctx) {
    const mapped = game.content.map === undefined ? withMap(game, (r) => r) : game;
    const runs = LIMITS["map.route-seeds"].value;
    const zero = { mean: 0, lo: 0, hi: 0 };
    const arm = { won: 0.3, lastFightHp: 40 };
    return { game: mapped, ctx: plantRouteGain(mapped, ctx, plant.id, { runs, planned: arm, random: arm, gain: { won: zero, lastFightHp: zero } }) };
  },
};

export default plant;
