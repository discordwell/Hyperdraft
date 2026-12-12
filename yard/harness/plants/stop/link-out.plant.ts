// A stop page that links out of itself: a published page is one file, and a link to an address breaks (DESIGN 2.2, the
// page stage's gate: "the page's links resolve"). `stop.page` must fail it.

import type { Plant } from "../../checks/types.ts";
import { pageOf, plantedStop } from "./base.ts";

const plant: Plant = {
  id: "stop.link-out",
  rows: ["B5.4-stop-page"],
  what: "a stop page with a link to an address outside it",
  async make(game, ctx) {
    return { game, ctx: plantedStop(ctx, plant.id, pageOf(40, ["#first", "http://127.0.0.1:4840/"])) };
  },
};

export default plant;
