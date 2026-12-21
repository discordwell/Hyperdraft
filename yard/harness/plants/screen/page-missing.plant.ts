// A thing whose page is a 404 (the verifier's H2, harness-words r1): a hand card's face id mistyped, so it is marked
// c:scaffold_strike_x, a page the wiki file does not hold, while the file holds c:scaffold_strike for its name.
// `screen.hover-tooltip-click-wiki` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.page-missing",
  rows: ["LN496"],
  what: "a card face marked with a page the wiki file does not hold, named as one it holds",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.frames[0]!.marks.spots.push({ key: "thing:c:scaffold_strike_x", kind: "thing", page: "c:scaffold_strike_x", name: "Scaffold Strike" });
      }),
    };
  },
};

export default plant;
