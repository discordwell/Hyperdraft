// An offered card that takes a place and pays nothing for it (ledger LN79, LN88; the owner: "It's still not doing that
// much and it's taking up space"): with it in the starter the strongest player's runs come to a third of a fight less
// than with a card that is never played, where every other card pays half a fight or more.

import type { Plant } from "../../checks/types.ts";
import { plantLab, soundCensus } from "./census-base.ts";

const plant: Plant = {
  id: "content.dud-card",
  rows: ["LN79", "LN88"],
  what: "an offered card pays a third of a fight less than a card never played, for both players",
  async make(game, ctx) {
    const { rewardPool } = await import("../../../packages/discover/src/index.ts");
    const dud = rewardPool(game)[0]!;
    const r = await soundCensus(game, ctx.gameId, (c) => (c === dud ? { pay: -0.35 } : null));
    return { game, ctx: plantLab(ctx, plant.id, "census", r) };
  },
};

export default plant;
