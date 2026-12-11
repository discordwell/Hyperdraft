// A card that states a count its words never say it grows with (a card that reads nothing, given a scaler's count).
// `mechanic.scales-said` must fail it, on any game.

import type { Plant } from "../../checks/types.ts";
import { plantScales } from "./scales-card.ts";

const plant: Plant = {
  id: "mechanic.scales-stray",
  rows: ["B5.24-scales-said"],
  what: "a card's module states it grows with a count its words never say; mechanic.scales-said must fail it",
  async make(game, ctx) {
    return plantScales(game, ctx, plant.id, { says: null, states: ["pile"] });
  },
};

export default plant;
