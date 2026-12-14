// A pool a player can count on (ledger LN332, LN334, LN340; BRIEF 5.43, the owner: "That is very much not true for
// Mothlight"): a given rare is shown in 98% of runs, a given boss relic in every run, and the run opens on the same three
// named cards every time, as Mothlight's played build and the second game's trunk did. `balance.pool-seen` fails it and
// `content.pool-seen-census` lists it.

import type { Plant } from "../../checks/types.ts";
import { plantPoolSeen, soundPoolSeen } from "../content/pool-seen-base.ts";

const plant: Plant = {
  id: "balance.pool-counted-on",
  rows: ["LN334", "LN340"],
  what: "a given rare is shown in 98% of runs, a given boss relic in every run, and the run opens on the same three named cards",
  async make(game, ctx) {
    const r = soundPoolSeen(game, ctx.gameId, { cards: { rare: 0.98 }, relics: { boss: 1 }, slots: [{ source: "opening", kind: "card", ids: ["a", "b", "c"], names: ["Alpha", "Beta", "Gamma"], runs: 1 }] });
    return { game, ctx: plantPoolSeen(ctx, plant.id, r) };
  },
};

export default plant;
