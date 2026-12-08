// L62, planted: the risk module declares a write of the defining module's state. The plan names the game's own two
// modules and three growth systems, so only the write is wrong; `mechanic.contract` must fail on it. Robust to any
// content: it changes only the risk module's declared writes.

import type { Plant } from "../../checks/types.ts";

const plant: Plant = {
  id: "mechanic.risk-writes-defining",
  rows: ["L62"],
  what: "the risk module's declared writes name the defining module; the contract check must fail it (L62)",
  async make(game, ctx) {
    const { defining, risk } = game.rules.mechanics;
    if (risk === undefined) throw new Error("the plant needs a game with a risk module");
    const planted = { ...game, rules: { ...game.rules, mechanics: { defining, risk: { ...risk, writes: [...risk.writes, defining.id] } } } };
    const plan = { ...ctx.plan, source: "plant", mechanics: { defining: defining.id, risk: risk.id }, growth: ["one", "two", "three"] };
    return { game: planted, ctx: { ...ctx, plan, plant: plant.id } };
  },
};

export default plant;
