// A card a rule deals into the first hand, where it takes a built card's place (the second game's Light the Room,
// WHY part 3): dealt first it pays nothing, in the first hand in 90% of fights where an even deal gives 25%; dealt as
// any other card it pays a fight. The census must fail the card with its cause, and the rule.

import type { Plant } from "../../checks/types.ts";
import { plantLab, soundCensus } from "./census-base.ts";

const plant: Plant = {
  id: "content.dealt-first-dud",
  rows: ["LN79", "LN86", "LN88"],
  what: "a rule deals an offered card first: it pays nothing dealt first and a fight dealt as any other card",
  async make(game, ctx) {
    const { rewardPool } = await import("../../../packages/discover/src/index.ts");
    const dud = rewardPool(game)[0]!;
    const r = await soundCensus(game, ctx.gameId, (c) => (c === dud ? { pay: -0.1, asAny: 1, agg: { first: { [dud]: { with: 540, even: 150 } }, movedUp: { [dud]: 540 } } } : null));
    return { game, ctx: plantLab(ctx, plant.id, "census", r) };
  },
};

export default plant;
