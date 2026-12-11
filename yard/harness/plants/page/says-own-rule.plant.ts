// A page that keeps its own copy of an engine rule (WHY.md ask 7): the frame fixture's fight page draws each hand card's
// cost mark from the card's base face in the pack's data, where the engine plays a raised card at its upgraded face's
// cost. An upgraded Scaffold Look's mark says 1, and its play takes 0.

import type { Plant } from "../../checks/types.ts";
import { game as scaffold } from "../../scaffold/content/index.ts";
import { plantedRoot } from "./base.ts";

const plant: Plant = {
  id: "page.says-own-rule",
  rows: ["B5.29-page-says"],
  what: "the frame fixture's cost marks drawn from each card's base face, by a rule of the page's own",
  async make(_game, ctx) {
    return { game: scaffold, ctx: plantedRoot(ctx, plant.id, "yard/games/stub-frame/client/planted/own-cost.tsx") };
  },
};

export default plant;
