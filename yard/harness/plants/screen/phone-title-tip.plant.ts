// Words given in a title (the YARD kit, DESIGN 1.1): a status chip that explains itself with a `title` and no anchor of
// words, which a resting pointer opens and a finger never does. `screen.phone-no-hover-only` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-title-tip",
  rows: ["LN4012"],
  what: "a phone page with a status chip that gives its words in a title alone",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) p.phone.titles.push({ id: "text:Bleed 2", title: "Lose 2 health at the start of your turn.", box: { x: 300, y: 40, w: 60, h: 24 } });
      }),
    };
  },
};

export default plant;
