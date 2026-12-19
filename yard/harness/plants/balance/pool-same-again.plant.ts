// A run shown the same cards again and again (ledger LN332; BRIEF 5.43; the HX check): the offers pick two uncommons a
// run and show them over and over, so a given uncommon is shown in 6% of runs, under any count-on line, where an even
// draw from the pool at the same offers shows it in 45%. `balance.pool-seen` fails it.

import type { Plant } from "../../checks/types.ts";
import { plantPoolSeen, readingAt, soundPoolSeen } from "../content/pool-seen-base.ts";

const plant: Plant = {
  id: "balance.pool-same-again",
  rows: ["LN332"],
  what: "the offers pick two uncommons a run and show them again and again: a given one in 6% of runs where an even draw shows 45%",
  async make(game, ctx) {
    const r = soundPoolSeen(game, ctx.gameId);
    const even = readingAt(36, 0.45);
    const sticky = { ...even, chance: 0.06, chanceMin: 0.03, chanceMax: 0.09, distinct: 2.2, repeats: 0.9 };
    return { game, ctx: plantPoolSeen(ctx, plant.id, { ...r, cards: { ...r.cards, uncommon: sticky } }) };
  },
};

export default plant;
