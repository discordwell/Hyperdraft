// Work on two heads (the first game's trap at J1 and F6: "Work sat on five heads, and the owner played one build while
// another was tuned"): every step green, but the head moved while the job ran.

import type { Plant } from "../../checks/types.ts";
import { plantHead } from "./head-base.ts";

const plant: Plant = {
  id: "jobs.one-head-two-heads",
  rows: ["P10"],
  what: "the join's steps are all green, but the head after them is not the head before",
  async make(game, ctx) {
    return { game, ctx: await plantHead(game, ctx, plant.id, "J1", (r) => ({ ...r, oneHead: false })) };
  },
};

export default plant;
