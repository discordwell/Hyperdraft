// A measuring player that misses the plain play (ledger LN90; the second game's WHY, part 4: a search that grew its row
// in one order held the Cairn in hand, and every card number it read was wrong by half): the reading of whether the
// player is the cause says it is, on the census's base arm.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { playerCausePath } from "../../checks/content/lab-result.ts";
import { plantLab } from "./census-base.ts";

/** A reading that names the player the cause, where the checks read it in `ctx`'s runs folder. */
export function plantCause(ctx: Parameters<Plant["make"]>[1]): void {
  const file = playerCausePath(ctx);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ tool: "player-cause", game: ctx.gameId, arm: "the starter on Hard, dev seeds 0 to 199", verdict: "player", reasons: ["a wider search beat the play made by more than 1 health in 14% of turns"] }));
}

const plant: Plant = {
  id: "content.player-is-cause",
  rows: ["LN90"],
  what: "the reading of the measuring player names it the cause: a wider search beat its play in 14% of turns",
  async make(game, ctx) {
    const planted = plantLab(ctx, plant.id, "census", {});
    plantCause(planted);
    return { game, ctx: planted };
  },
};

export default plant;
