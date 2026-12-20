// An unmarked chip: a glyph with a number beside it on a foe's plate, with no data-thing, data-term or data-term-of.
// `screen.hover-tooltip-click-wiki` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.chip-unmarked",
  rows: ["LN496"],
  what: "a chip with a glyph and a number and no mark",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.frames[0]!.marks.unmarked.push({ what: "glyph", name: "poison", region: "plate" });
      }),
    };
  },
};

export default plant;
