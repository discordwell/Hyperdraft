// A run the engine cannot finish: the game's fire census, read on its content as it stands with every card fired, met a
// run that threw. `content.fire-census` must fail it, on the unplayable side.

import { readFileSync, writeFileSync } from "node:fs";
import type { Plant } from "../../checks/types.ts";
import { censusPath } from "../../checks/content/fire-census.check.ts";
import { censusRoot } from "./card-never-fired.plant.ts";

const plant: Plant = {
  id: "content.census-crash",
  rows: ["P6", "LN385"],
  what: "the fire census of the game as it stands met a run that threw: every card fired, and one run never finished",
  async make(game, ctx) {
    const runs = censusRoot(ctx.root, game, ctx.gameId, plant.id, []);
    const file = censusPath(runs, ctx.gameId);
    const census = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    writeFileSync(file, JSON.stringify({ ...census, problems: [{ what: "seed 17, random player", message: "TypeError: the run has no step to take\n    at step", kind: "crash" }] }));
    return { game, ctx: { ...ctx, runs, plant: plant.id } };
  },
};

export default plant;
