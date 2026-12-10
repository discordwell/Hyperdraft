// A pictured intro whose pictures were never painted: two pages, each drawing the stand-in the art table draws in code
// for a key it has no picture of. `screen.intro-pictured` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { picturedIntroFrames } from "./intro-base.ts";

const plant: Plant = {
  id: "screen.intro-stand-in",
  rows: ["B5.24-intro-pictured"],
  what: "a run's introduction of two pages, each drawing a stand-in where its picture should be",
  async make(game, ctx) {
    return { game, ctx: plantRoot(ctx, plant.id, picturedIntroFrames(false)) };
  },
};

export default plant;
