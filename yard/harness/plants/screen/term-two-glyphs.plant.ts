// A term drawn with two different glyphs on two pages: Block is the guard on the fight and a shield on the reward.
// `screen.one-symbol-a-kind-everywhere` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.term-two-glyphs",
  rows: ["LN617"],
  what: "Block drawn with one glyph on the fight and another on the reward",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.frames[1]!.marks.symbols[0] = { drawing: "svg:shield", how: "svg", name: "shield", anchor: { by: "term", term: "block" } };
      }),
    };
  },
};

export default plant;
