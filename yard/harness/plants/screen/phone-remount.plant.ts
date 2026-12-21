// A tree that remounts when the phone turns (the YARD kit, DESIGN 1.1): turned upright and back, the page's app is a new
// element, drawn again from nothing, so whatever it held is lost. `screen.phone-turn` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-remount",
  rows: ["LN4014"],
  what: "a phone page whose app is a new element after the phone is turned upright and back",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (_pages, index) => {
        for (const t of index.turns) t.back.sameApp = false;
      }),
    };
  },
};

export default plant;
