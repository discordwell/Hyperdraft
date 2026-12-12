// A run of the lead board that shows only the next row (ask delve T7-map-gate-zero; BRIEF 5.27, the owner's golden
// rule): the run page offers two leads and declares the act ahead, its midpoint's day and its boss, and draws neither.
// `screen.map-shows-ahead` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { aheadFrame } from "./ahead-base.ts";

const plant: Plant = {
  id: "screen.ahead-unshown",
  rows: ["LN22"],
  what: "a lead board's run page that offers two leads and draws nothing of the act ahead it declares: not its boss, not the midpoint's day",
  async make(game, ctx) {
    return { game, ctx: plantRoot(ctx, plant.id, [aheadFrame("plant/ahead-unshown", { declared: true, drawn: false })]) };
  },
};

export default plant;
