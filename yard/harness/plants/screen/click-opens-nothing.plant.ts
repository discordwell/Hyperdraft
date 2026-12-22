// A thing whose click opens nothing: the Bell's page is in the wiki file and a click on it opens none. `screen.hover-
// tooltip-click-wiki` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.click-opens-nothing",
  rows: ["LN496"],
  what: "a thing whose click opens no wiki page",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.ways[0]!.spots.find((s) => s.walk === "show" && s.spot.name === "Bell")!.faults = [{ rule: 6, at: 'thing "Bell"', what: "a click opened no wiki page (its page r:bell is in the wiki file)" }];
      }),
    };
  },
};

export default plant;
