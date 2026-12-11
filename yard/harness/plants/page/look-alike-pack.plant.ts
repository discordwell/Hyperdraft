// Two look-alike cards that differ in what stays or leaves (WHY.md ask 9): on a pack where Scaffold Heavy exhausts
// (alike-pack.ts), it opens with Scaffold Strike's words and is gone for the fight once played, where the Strike comes
// back. Read from the words and from the page the client template draws of that pack.

import type { Plant } from "../../checks/types.ts";
import { game } from "./alike-pack.ts";
import { plantedRoot } from "./base.ts";

const plant: Plant = {
  id: "page.look-alike-pack",
  rows: ["B5.29-look-alike"],
  what: "Scaffold Heavy exhausts: it opens with Scaffold Strike's words and wears its glyph, and leaves the fight once played where the Strike comes back",
  async make(_game, ctx) {
    return { game, ctx: plantedRoot(ctx, plant.id, "yard/harness/scaffold/client/index.tsx", "yard/harness/plants/page/alike-pack.ts") };
  },
};

export default plant;
