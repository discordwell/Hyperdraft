// An explanation that shows under the resting mouse and closes by itself at once (the verifier's H12, harness-words r3):
// the mouse's tooltip of Block opens and closes 100 ms later, the mouse still on it. `screen.hover-tooltip-click-wiki`
// must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.tip-flickers",
  rows: ["LN496"],
  what: "a tooltip that closes by itself under the resting mouse",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        const block = x.ways[0]!.spots.find((s) => s.walk === "show" && s.spot.kind === "word")!;
        block.faults = [{ rule: 1, at: 'word "Block"', what: "its explanation showed and closed by itself within 400 ms, the mouse still resting on it" }];
      }),
    };
  },
};

export default plant;
