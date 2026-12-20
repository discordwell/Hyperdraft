// A card's name cut by its box on a phone (the YARD kit, DESIGN 1.1; the kit's verifier, round 2, 2026-12-19): the frame
// facts a phone page carries say the name's box cuts its words, as the bench's study page did at phone sizes, and no
// phone check read it. `screen.phone-fits` must fail it, by the desk's own clipping verdict.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-name-cut",
  rows: ["LN4013"],
  what: "a phone page whose hand card's name is cut by its box",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) p.cards[0] = { ...p.cards[0]!, title: { words: p.cards[0]!.name, broken: [], cut: true } };
      }),
    };
  },
};

export default plant;
