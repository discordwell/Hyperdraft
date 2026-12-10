// Hard that the harness's best cannot beat (the owner, BRIEF 5.11: "Even an AI player should be able to beat hard"): the
// getting-good job's ladder with the reference winning one run in ten. `balance.hard-beatable` must fail it.

import type { Plant } from "../../checks/types.ts";
import { ladderOf, ladderResult, plantResult } from "../players/job-base.ts";

const plant: Plant = {
  id: "balance.reference-at-ten",
  rows: ["L53", "L131"],
  what: "a ladder whose reference wins 10% of Hard runs",
  async make(game, ctx) {
    const ladder = ladderOf([["random", 0], ["greedy", 2], ["search", 6], ["reference", 10], ["rollouts", 12]]);
    return { game, ctx: plantResult(ctx, plant.id, "F2", ladderResult(ctx.gameId, "F2", ladder)) };
  },
};

export default plant;
