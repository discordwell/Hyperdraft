// The reading of fights that cannot end, made on this thread for a planted game (`fights.every-fight-ends` on a plant):
// the game's strongest player over a few dev runs on Hard, the plant's changes passed as content overrides, as the
// fight checks pass a plant's game to the sim (run.ts `overridesOf`).

import type { FightEnds } from "../../../packages/sim/src/index.ts";
import type { Ctx, Game } from "../types.ts";

/** Dev runs a planted game is read over: the plants make every run meet the fight they change. */
export const PLANTED_RUNS = 6;

export async function readPlanted(game: Game, ctx: Ctx): Promise<FightEnds> {
  const s = await import("../../../packages/sim/src/index.ts");
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const { loadGame } = await import("../../cmd/check.ts");
  const { overridesOf, strongOf } = await import("./run.ts");
  const m = readManifest(ctx.gameId);
  const base = await loadGame(ctx.gameId);
  const strong = await strongOf(m);
  const arm = { game: s.gameRefOf(m), gameId: ctx.gameId, spec: strong.spec, seeds: s.seedsOf("dev", PLANTED_RUNS), difficulty: "hard" as const, overrides: { tuning: [], content: overridesOf(base, game) }, arm: `${strong.name}, hard, ${PLANTED_RUNS} dev runs, planted ${ctx.plant}` };
  const { runs: _, ...reading } = await s.readFightEnds(arm, { workers: 0 });
  return reading;
}
