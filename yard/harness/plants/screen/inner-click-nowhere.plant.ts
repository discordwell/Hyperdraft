// A click inside that goes nowhere: a click on Block inside the Bell's held explanation opens no page, and Block's is
// in the wiki file. `screen.nested-explanations-click-to-wiki` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.inner-click-nowhere",
  rows: ["LN537"],
  what: "a click on a word inside a held explanation that goes nowhere",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.ways[0]!.spots.find((s) => s.walk === "nested")!.faults = [{ rule: 4, at: 'thing "Bell"', what: 'a click on "Block" opened no wiki page' }];
      }),
    };
  },
};

export default plant;
