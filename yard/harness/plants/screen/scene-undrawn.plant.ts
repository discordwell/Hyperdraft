// A scene the run plays and the screen never draws (HP, 2026-12-10: the core played the third game's call and "Shut
// Out" as its run came to their rows, the text game said them, and no client drew one): the step that comes to the
// scene's row lands on its fight, the facts state the scene, and nothing is drawn over the page. `screen.scene-shown`
// must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { sceneFrame, withScenes } from "./scene-base.ts";

const plant: Plant = {
  id: "screen.scene-undrawn",
  rows: ["B5.14-scene-shown"],
  what: "a fight page on the step that plays a scene of its row, the scene stated in its facts and drawn nowhere",
  async make(game, ctx) {
    return { game: withScenes(game), ctx: plantRoot(ctx, plant.id, [sceneFrame("plant/scene-undrawn", false)]) };
  },
};

export default plant;
