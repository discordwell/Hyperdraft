// A ladder the job refused to finish (the HC check's finding, ask 11: the getting-good stages passed on an advisory while
// nothing read the job): with no fitted run policy the job refuses the reference's two rungs by name and plays the rest.

import type { Plant } from "../../checks/types.ts";
import { ladderOf, ladderResult, plantResult } from "./job-base.ts";

const plant: Plant = {
  id: "players.ladder-refused",
  rows: ["L129"],
  what: "the job refused the reference's rungs (no fitted run policy) and wrote a ladder of the three below",
  async make(game, ctx) {
    const measured = ladderOf([["random", 0], ["greedy", 10], ["search", 25]]);
    const lacks = [{ part: "the reference's rungs: the search with this game's leaf and its fitted drafter, and that with rollouts", tool: "yard/games/<game>/players/run-policy.json, the run policy the pilot stage fits" }];
    return { game, ctx: plantResult(ctx, plant.id, "A5", ladderResult(ctx.gameId, "A5", measured, { lacks })) };
  },
};

export default plant;
