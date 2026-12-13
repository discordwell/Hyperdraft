// A card name broken inside a word (ask T7-name-break, the third game's slice, 2026-12-11: "EVERYB / ODY / BACK IN" and
// "CROWD / BARRIE+ / R" on 72 px faces in the deck drawer passed every screen check): on a fight at 1440 by 900, a hand
// card's title with a line break inside one of its words. `screen.clipping` must fail it.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.v2-name-broken",
  rows: ["L140"],
  what: "a hand card's name drawn with a line break inside a word, on a fight at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    const card = page.cards.find((c) => c.zone === "hand");
    if (card === undefined) throw new Error("the v2 base fight has no hand card");
    card.title = { words: "Everybody Back In", broken: ["Everybody"], cut: false };
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
