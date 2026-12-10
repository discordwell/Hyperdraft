// An introduction of three screens whose second picture is drawn as its stand-in (asks T2-intro-pictures, 2026-12-10:
// the art table draws a stand-in under a key with no picture, and the page's facts say so). The intro gate must fail
// it, naming the screen and the picture's key.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { introScreenFrames } from "./intro-base.ts";

const plant: Plant = {
  id: "screen.intro-stand-in",
  rows: ["L109"],
  what: "an introduction of three screens whose second picture, panel/town, is drawn as its stand-in",
  async make(game, ctx) {
    return { game, ctx: plantRoot(ctx, plant.id, introScreenFrames([1])) };
  },
};

export default plant;
