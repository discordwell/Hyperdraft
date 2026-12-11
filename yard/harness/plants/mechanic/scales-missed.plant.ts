// A card whose words say it grows with a count, and whose module states nothing for it (the second game's T4 verifier,
// break S01: its Topple, and S05: its spikes' turns). `mechanic.scales-said` must fail it, on any game.

import type { Plant } from "../../checks/types.ts";
import { plantScales } from "./scales-card.ts";

const plant: Plant = {
  id: "mechanic.scales-missed",
  rows: ["B5.24-scales-said"],
  what: "a card's words say it grows with a count and its module's statement names none; mechanic.scales-said must fail it",
  async make(game, ctx) {
    return plantScales(game, ctx, plant.id, { says: "pile", states: [] });
  },
};

export default plant;
