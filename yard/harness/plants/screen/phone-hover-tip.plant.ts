// Words shown on hover alone (the YARD kit, DESIGN 1.1): a style rule live on the phone page whose selector needs
// `:hover` and that shows a card's words hidden at rest, which a finger never shows. `screen.phone-no-hover-only` must
// fail it.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-hover-tip",
  rows: ["LN4012"],
  what: "a phone page with a rule that shows a card's words on hover alone",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) p.phone.hoverRules.push({ selector: ".card:hover .card-words", shows: ["display"], hides: 3 });
      }),
    };
  },
};

export default plant;
