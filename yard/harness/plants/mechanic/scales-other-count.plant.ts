// A card that states another count than the one its words say it grows with (the second game's T4 verifier, break S03:
// a spike's own number stated as the ore dug). `mechanic.scales-said` must fail it, on any game.

import type { Plant } from "../../checks/types.ts";
import { plantScales } from "./scales-card.ts";

const plant: Plant = {
  id: "mechanic.scales-other-count",
  rows: ["B5.24-scales-said"],
  what: "a card's words say it grows with one count and its module states another; mechanic.scales-said must fail it",
  async make(game, ctx) {
    return plantScales(game, ctx, plant.id, { says: "pile", states: ["turns"] });
  },
};

export default plant;
