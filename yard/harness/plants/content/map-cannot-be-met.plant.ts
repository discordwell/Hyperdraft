// Map rules no map can meet (harness-HO.md, "Not built": the generator makes the map anyway after its tries, and only a
// game's own test said so): one stop a row, so every route is one line and meets no fork. `content.map-made` must fail.

import type { Plant } from "../../checks/types.ts";
import { withMap } from "./map-base.ts";

const plant: Plant = {
  id: "content.map-cannot-be-met",
  rows: ["B5.27-map-made"],
  what: "map rules no map can meet: one stop a row, so no route meets a choice",
  async make(game, ctx) {
    return { game: withMap(game, (r) => ({ ...r, width: [1, 1] })), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
