// Every run lost (the HT check's "Not held" 3: the second game's every player lost every run by act 2): a sound census
// whose measuring player's bare starter never wins. `players.wins-through` must fail it, and the census and growth
// bands read it as untrusted.

import type { Plant } from "../../checks/types.ts";
import { plantLab, soundCensus } from "../content/census-base.ts";

const plant: Plant = {
  id: "players.nobody-wins",
  rows: ["B5.29-wins-through"],
  what: "a census whose measuring player loses every run of every arm",
  async make(game, ctx) {
    const r = await soundCensus(game, ctx.gameId);
    const lost = { ...r, arms: r.arms.map((a) => ({ ...a, runs: a.runs.map((x) => ({ ...x, result: "lost" as const, act: 2, bosses: [1] })) })) };
    return { game, ctx: plantLab(ctx, plant.id, "census", lost) };
  },
};

export default plant;
