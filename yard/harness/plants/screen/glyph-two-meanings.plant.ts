// One glyph on a card kind and on a foe's intent: the open hand drawn for the Grab kind of card and for a foe's Shove
// (the Only Skating fault). `screen.one-symbol-a-kind-everywhere` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.glyph-two-meanings",
  rows: ["LN617"],
  what: "one glyph on a card kind and on a foe's intent",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.frames[0]!.marks.symbols.push({ drawing: "svg:hand", how: "svg", name: "hand", anchor: { by: "card", kind: "grab" } }, { drawing: "svg:hand", how: "svg", name: "hand", anchor: { by: "intent", title: "Shove 4" } });
      }),
    };
  },
};

export default plant;
