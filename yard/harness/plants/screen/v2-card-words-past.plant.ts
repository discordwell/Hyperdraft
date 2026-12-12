// A card's words past its face (ask T7-names-width, the second game's slice, 2026-12-11: with Names on, delve's Mattock
// ran "Width Width Tier 1" 4 to 12 px past its face at every size, its tier's number cut off, while the fit read the
// face's height alone): on a fight at 1440 by 900, a hand card whose rules text stands 8 px past its box sideways.
// `screen.clipping` must fail it.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.v2-card-words-past",
  rows: ["L140"],
  what: "a hand card's rules text standing 8 px past its box, on a fight at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    const card = page.cards.find((c) => c.zone === "hand");
    if (card === undefined) throw new Error("the v2 base fight has no hand card");
    card.wordsPast = 8;
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
