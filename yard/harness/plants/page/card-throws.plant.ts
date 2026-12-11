// A page that throws on a card it has no line for (WHY.md ask 8): the frame fixture's fight page words each hand card's
// operations from a table of its own with no line for a draw, so with a Scaffold Look or a Scaffold Brace in hand the
// page throws and draws nothing, as the second game's did with Drive Home in hand.

import type { Plant } from "../../checks/types.ts";
import { game as scaffold } from "../../scaffold/content/index.ts";
import { plantedRoot } from "./base.ts";

const plant: Plant = {
  id: "page.card-throws",
  rows: ["B5.29-renders"],
  what: "the frame fixture's fight page throws while a card that draws is in hand",
  async make(_game, ctx) {
    return { game: scaffold, ctx: plantedRoot(ctx, plant.id, "yard/games/stub-frame/client/planted/own-ops.tsx") };
  },
};

export default plant;
