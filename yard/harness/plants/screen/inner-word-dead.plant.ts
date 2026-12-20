// A word inside that opens nothing: a finger's tap on Block inside the Bell's held explanation opens no level.
// `screen.nested-explanations-click-to-wiki` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.inner-word-dead",
  rows: ["LN537"],
  what: "a word inside a held explanation that opens nothing",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.ways[1]!.spots.find((s) => s.walk === "nested")!.faults = [{ rule: 3, at: 'thing "Bell"', what: 'a tap on "Block" at level 1 opened no level of its own', code: "screen.nested-unopened" } as never];
      }),
    };
  },
};

export default plant;
