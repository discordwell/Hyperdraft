// A face that differs from the pack's: the Strike's upgrade drawn as Deal 10 damage, where the scaffold's pack says 9.
// `screen.right-click-shows-upgrades` must fail it.

import type { Plant } from "../../checks/types.ts";
import { PACK_GAME, plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.upgrade-face-differs",
  rows: ["LN528"],
  what: "a card offered whose upgrade face is not the pack's",
  async make(_game, ctx) {
    return {
      game: PACK_GAME,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        const s = x.ways[0]!.spots.find((s) => s.walk === "upgrades")!;
        (s.upgrades!.faces[0] as { text: string }).text = "Deal 10 damage.";
      }),
    };
  },
};

export default plant;
