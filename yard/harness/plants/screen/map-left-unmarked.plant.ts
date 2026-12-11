// A route that left something behind, unmarked (BRIEF 5.27, the owner: "you can see the paths in advance so you can
// basically plot your way out through the act"; HP's "Not built", 2026-12-10: the third game's hard room walked past
// comes back at the gate, and nothing on the map said so). The run page declares a stop walked past that left something
// the last fight reads, and the last fight with one more waiting there, and draws the stops and paths with no mark on
// either. `screen.map-shows-ahead` must fail it.

import type { Plant } from "../../checks/types.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { plantRoot } from "./base.ts";
import { mapFrame } from "./map-base.ts";

/** The base map with its first row walked through: `a` taken, `b` walked past and left something the boss reads. */
export function leftBehind(map: MapFacts): MapFacts {
  return {
    ...map,
    at: "a",
    stops: map.stops.map((s) => (s.id === "a" ? { ...s, been: "taken" as const } : s.id === "b" ? { ...s, been: "passed" as const, left: { says: "It waits at the Boss." } } : s.id === "boss" ? { ...s, waits: { n: 1, says: "One more waits here." } } : s)),
  };
}

const plant: Plant = {
  id: "screen.map-left-unmarked",
  rows: ["LN22"],
  what: "a run page whose map declares a stop walked past that left something the last fight reads, and draws no mark of it and no count at the last fight",
  async make(game, ctx) {
    const frame = mapFrame("plant/map-left-unmarked", (page) => {
      page.game = { ...page.game!, map: leftBehind(page.game!.map!) };
    });
    return { game, ctx: plantRoot(ctx, plant.id, [frame]) };
  },
};

export default plant;
