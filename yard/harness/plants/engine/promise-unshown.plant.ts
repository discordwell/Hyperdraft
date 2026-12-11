// A promise the plan makes and no example shows (T4's gate: "an example for every promise"): the plan gains a last
// promise that no test of the game names. `engine.promise-examples` must fail it, on any game.

import type { Plant } from "../../checks/types.ts";

export const UNSHOWN = "A promise no test of the game shows.";

const plant: Plant = {
  id: "engine.promise-unshown",
  rows: ["L52-examples"],
  what: "the plan makes one more promise, and no test names it",
  async make(game, ctx) {
    return { game, ctx: { ...ctx, plan: { ...ctx.plan, promises: [...(ctx.plan.promises ?? []), UNSHOWN] }, plant: plant.id } };
  },
};

export default plant;
