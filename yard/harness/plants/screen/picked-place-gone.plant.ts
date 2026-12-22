// A picked card with nowhere to be put: the Guard, which takes no target, is picked by a press and the page shows no
// place that takes it. `screen.a-click-keeps-the-card` must fail it.

import type { Plant } from "../../checks/types.ts";
import { faultOn, plantHandRoot } from "./hand-base.ts";

const plant: Plant = {
  id: "screen.picked-place-gone",
  rows: ["LN4015"],
  what: "a picked card with no target and no play area shown for it",
  async make(game, ctx) {
    return {
      game,
      ctx: plantHandRoot(ctx, plant.id, (x) => {
        for (const way of ["mouse", "finger"] as const) faultOn(x, way, "Guard", { kind: "place-unshown", what: "picked by a press, nothing outside the hand takes the card: no control carries an action of it" });
      }),
    };
  },
};

export default plant;
