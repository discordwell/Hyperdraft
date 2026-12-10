// A kind of stop the game names that no map places: weight 0 and no row of its own. `content.map-made` must name it.

import type { Plant } from "../../checks/types.ts";
import { withMap } from "./map-base.ts";

const plant: Plant = {
  id: "content.map-kind-never-met",
  rows: ["B5.27-map-made"],
  what: "a kind of stop named and never placed: weight 0, with no row every path runs through",
  async make(game, ctx) {
    return { game: withMap(game, (r) => ({ ...r, kinds: { ...r.kinds, vault: { does: { does: "rest" }, word: "Vault", weight: 0 } } })), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
