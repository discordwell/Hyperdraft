// A game whose content declares a scene by row of its map and whose client states none and draws none: every recorded
// page is a page with no scene, as the client template's were before it drew them. `screen.scene-shown` must fail it.

import type { Plant } from "../../checks/types.ts";
import { baseFrameV2, plantRoot } from "./base.ts";
import { withScenes } from "./scene-base.ts";

const plant: Plant = {
  id: "screen.scene-unrecorded",
  rows: ["B5.14-scene-shown"],
  what: "a game whose content declares a scene by row and whose recorded pages never play one",
  async make(game, ctx) {
    return { game: withScenes(game), ctx: plantRoot(ctx, plant.id, [baseFrameV2("fight")]) };
  },
};

export default plant;
