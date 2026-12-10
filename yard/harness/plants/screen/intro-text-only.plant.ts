// An intro of words alone (BRIEF 5.24, the owner: "Give me an actual intro ... or a couple of screens for cutscenes"):
// the run opens on one page of lines with no picture, as the second game's did. `screen.intro-pictured` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { introFrame } from "./intro-base.ts";

const plant: Plant = {
  id: "screen.intro-text-only",
  rows: ["B5.24-intro-pictured"],
  what: "a run's introduction of one page of words with no picture",
  async make(game, ctx) {
    return { game, ctx: plantRoot(ctx, plant.id, [introFrame()]) };
  },
};

export default plant;
