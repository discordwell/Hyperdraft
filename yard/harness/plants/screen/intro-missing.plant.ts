// A game whose run opens with no introduction (L109, the owner 2026-12-06: "The game needs an intro"): its recorded
// frames hold no page tagged `intro`. The intro gate must fail it whatever the readers would say.

import type { Plant } from "../../checks/types.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

const plant: Plant = {
  id: "screen.intro-missing",
  rows: ["L109"],
  what: "a shell game's frames with no page of a run's introduction",
  async make(game, ctx) {
    return { game, ctx: plantRoot(ctx, plant.id, [baseFrameV2("choice"), baseFrameV2("fight")]) };
  },
};

export default plant;
