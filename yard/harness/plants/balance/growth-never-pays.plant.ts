// A game where no way of taking cards pays (ledger LN77; the second game, WHY part 2: "any one card added costs that
// good player about 14 wins in 100 [...] Taking the first card offered at every reward drops it from 88 to 9"): every
// drafter ends the mark act weaker than taking none.

import type { Plant } from "../../checks/types.ts";
import { plantLab } from "../content/census-base.ts";
import { soundGrowth } from "./growth-base.ts";

const plant: Plant = {
  id: "balance.growth-never-pays",
  rows: ["LN77"],
  what: "every drafter ends the mark act with less health than taking none; every card added costs",
  async make(game, ctx) {
    const r = soundGrowth(game, ctx.gameId, { "draft:first": -0.3, "draft:random": -0.25, "draft:table": -0.05, "dead:1": -0.1, "dead:2": -0.2, "dead:5": -0.4, "live:1": -0.1, "live:2": -0.2, "live:5": -0.4 });
    return { game, ctx: plantLab(ctx, plant.id, "growth", r) };
  },
};

export default plant;
