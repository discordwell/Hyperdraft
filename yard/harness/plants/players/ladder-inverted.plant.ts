// A ladder whose reference loses to the rung below it (DESIGN 4.4, C6 "the ladder is a ladder"): the search with the
// game's own leaf and drafter wins less, seed by seed, than the one-turn search on the prior policy.

import type { Plant } from "../../checks/types.ts";
import { ladderOf, ladderResult, plantResult } from "./job-base.ts";

const plant: Plant = {
  id: "players.ladder-inverted",
  rows: ["L129"],
  what: "the reference rung wins fewer of the confirm seeds than the one-turn search below it, beyond the interval",
  async make(game, ctx) {
    const measured = ladderOf([["random", 0], ["greedy", 10], ["search", 25], ["reference", 5], ["rollouts", 45]]);
    return { game, ctx: plantResult(ctx, plant.id, "A5", ladderResult(ctx.gameId, "A5", measured)) };
  },
};

export default plant;
