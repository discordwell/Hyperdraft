// A measuring player that leaves the run's growth unused where a person takes it (WHY.md ask 2): a reading of this
// build whose player takes a tenth of a person's growth acts a run. `players.growth-use` must list it.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";
import { growthUsePath } from "../../checks/players/growth-use.check.ts";

const plant: Plant = {
  id: "players.growth-unused",
  rows: ["B5.29-growth-use"],
  what: "a reading of this build whose player takes a tenth of a person's growth acts a run",
  async make(game, ctx) {
    const runs = join(ctx.root, "loops", ".cache", "plants", plant.id, "runs");
    const file = growthUsePath(runs, ctx.gameId);
    mkdirSync(dirname(file), { recursive: true });
    const r = { tool: "growth-use", game: ctx.gameId, difficulty: "hard", build: contentHash(game.content), otherBuilds: 2, player: { who: "the measuring player", runs: 200, won: 90 }, people: { runs: 5 }, verdict: "player", reasons: ["the measuring player used 1.5 acts of the run's growth a run, under 0.5 of a person's 15.0"] };
    writeFileSync(file, JSON.stringify(r));
    return { game, ctx: { ...ctx, plant: plant.id, runs } };
  },
};

export default plant;
