// A thing in sight and out of reach on every frame (the verifier's H9, harness-words r3): the Horn is drawn on both
// frames under a layer that draws nothing there and takes the pointer, so no way walks it.
// `screen.hover-tooltip-click-wiki` must fail it; the holds, going in and the upgrades list it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.mark-covered",
  rows: ["LN496"],
  what: "a thing in sight under a clear layer on every frame",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        for (const f of x.frames) f.marks.spots.push({ key: "thing:r:horn", kind: "thing", page: "r:horn", name: "Horn", hid: true, under: 'div[data-region="veil"]', clear: true });
        x.pages.push("r:horn");
        x.titles = { ...x.titles, "r:horn": "Horn" };
      }),
    };
  },
};

export default plant;
