// A map whose stops ahead are drawn as pictures alone (BRIEF 5.27, the owner: "You can see normal encounter, elite
// encounter, shop?, whatever your encounter types are"): every stop and path is drawn, and no stop says its kind in its
// label or tooltip. `screen.map-shows-ahead` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { mapFrame } from "./map-base.ts";

const plant: Plant = {
  id: "screen.map-kind-unsaid",
  rows: ["LN22"],
  what: "a run page whose map draws every stop and path ahead, and no stop says its kind in words",
  async make(game, ctx) {
    const frame = mapFrame("plant/map-kind-unsaid", (page) => {
      page.map = { stops: page.map!.stops.map((s) => ({ ...s, words: "" })), paths: page.map!.paths };
    });
    return { game, ctx: plantRoot(ctx, plant.id, [frame]) };
  },
};

export default plant;
