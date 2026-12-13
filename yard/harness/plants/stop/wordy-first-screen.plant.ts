// A stop page whose first screen holds far more words than a screen holds (BRIEF 5.4: "Oh yeah there are way too many
// words."): `stop.page` must fail it on its words alone, its links and its play copy as they should be.

import type { Plant } from "../../checks/types.ts";
import { pageOf, plantedStop } from "./base.ts";

const plant: Plant = {
  id: "stop.wordy-first-screen",
  rows: ["B5.4-stop-page"],
  what: "a stop page whose first screen holds 600 words",
  async make(game, ctx) {
    return { game, ctx: plantedStop(ctx, plant.id, pageOf(600)) };
  },
};

export default plant;
