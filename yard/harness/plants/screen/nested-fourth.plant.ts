// A fourth level: a word on the third level of a held explanation opens another. `screen.nested-explanations-click-to-
// wiki` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.nested-fourth",
  rows: ["LN537"],
  what: "a word on the third level that opens a fourth",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.ways[0]!.spots.find((s) => s.walk === "nested")!.faults = [{ rule: 3, at: 'thing "Bell"', what: "a word on the third level opened a fourth" }];
      }),
    };
  },
};

export default plant;
