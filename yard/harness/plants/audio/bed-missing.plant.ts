// A page with no bed under it (LN202): the frame fixture whose sound table names no bed for a fight
// (games/stub-frame/client/planted/no-fight-bed.tsx). `audio.beds-under` must list every fight in every act.

import type { Plant } from "../../checks/types.ts";
import { game as scaffold } from "../../scaffold/content/index.ts";
import { plantedRoot } from "../page/base.ts";

const plant: Plant = {
  id: "audio.bed-missing",
  rows: ["LN202"],
  what: "the frame fixture's sound table names no bed for a fight",
  async make(_game, ctx) {
    return { game: scaffold, ctx: plantedRoot(ctx, plant.id, "yard/games/stub-frame/client/planted/no-fight-bed.tsx") };
  },
};

export default plant;
