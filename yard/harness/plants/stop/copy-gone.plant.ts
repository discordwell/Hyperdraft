// A stop whose play copy is recorded and not on the machine (the second game's first stop, 2026-12-11: the page named a
// command that could not serve it): `stop.page` must fail it, naming the command that builds the copy again.

import type { Plant } from "../../checks/types.ts";
import { pageOf, plantedStop } from "./base.ts";

const plant: Plant = {
  id: "stop.copy-gone",
  rows: ["B5.4-stop-page"],
  what: "a stop page whose play copy is recorded and missing",
  async make(game, ctx) {
    return { game, ctx: plantedStop(ctx, plant.id, pageOf(40), false) };
  },
};

export default plant;
