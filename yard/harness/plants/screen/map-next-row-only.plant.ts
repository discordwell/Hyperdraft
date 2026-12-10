// A map that draws only the next row (BRIEF 5.27, the owner: "you can see the paths in advance so you can basically plot
// your way out through the act"): the run page declares the act's map, and draws the stops the player may take now and
// nothing past them, no later stop and no path. `screen.map-shows-ahead` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { mapFrame } from "./map-base.ts";

const plant: Plant = {
  id: "screen.map-next-row-only",
  rows: ["LN22"],
  what: "a run page whose map draws the next row of stops and nothing beyond it: no later stop, no path",
  async make(game, ctx) {
    const frame = mapFrame("plant/map-next-row-only", (page) => {
      // The ways on: the stops a control takes now.
      const next = new Set(page.controls.filter((c) => c.attrs["action-key"] !== undefined).map((c) => c.attrs["stop"]));
      page.map = { stops: page.map!.stops.filter((s) => next.has(s.id)), paths: [] };
    });
    return { game, ctx: plantRoot(ctx, plant.id, [frame]) };
  },
};

export default plant;
