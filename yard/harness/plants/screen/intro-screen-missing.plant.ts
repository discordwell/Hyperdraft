// An introduction of three screens whose second screen has no recorded frame (asks T2-intro-pictures, 2026-12-10): a
// screen nobody photographed is read by no reader and held to no check. The intro gate must fail it, naming the screen.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { introScreenFrames } from "./intro-base.ts";

const plant: Plant = {
  id: "screen.intro-screen-missing",
  rows: ["L109"],
  what: "an introduction of three screens whose frames hold the first and the last, and not the second",
  async make(game, ctx) {
    const [first, , last] = introScreenFrames();
    return { game, ctx: plantRoot(ctx, plant.id, [first!, last!]) };
  },
};

export default plant;
