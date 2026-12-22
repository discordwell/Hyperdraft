// Every run lost (the HT check's "Not held" 3: the second game's every player lost every run by act 2): a growth
// measure whose player never wins, whatever it takes. `players.wins-through` must fail it, and `balance.growth-pays`
// read it as untrusted.

import type { Plant } from "../../checks/types.ts";
import { soundGrowth } from "../balance/growth-base.ts";
import { plantLab } from "../content/lab-base.ts";

const plant: Plant = {
  id: "players.nobody-wins",
  rows: ["B5.29-wins-through"],
  what: "a growth measure whose player loses every run of every arm",
  async make(game, ctx) {
    const r = soundGrowth(game, ctx.gameId, {});
    const lost = { ...r, arms: r.arms.map((a) => ({ ...a, runs: a.runs.map((x) => ({ ...x, result: "lost" as const, bosses: [] })) })) };
    return { game, ctx: plantLab(ctx, plant.id, "growth", lost) };
  },
};

export default plant;
