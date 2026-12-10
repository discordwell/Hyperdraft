// One route that takes every win (BRIEF 5.24: "This feels a little bit like it's solved"): every read win of the sound
// result rides the same route.

import type { Plant } from "../../checks/types.ts";
import { plantRoutes, soundRoutes } from "./routes-base.ts";

const plant: Plant = {
  id: "bold.one-route-wins",
  rows: ["B5.24-routes", "L122"],
  what: "one route rides every one of the strongest player's wins",
  async make(game, ctx) {
    const f = soundRoutes(game, ctx.gameId);
    const runs = f.result.runs!;
    const decks = runs.decks.map((d) => ({ ...d, cards: [...d.cards.filter((c) => c !== f.b && c !== f.pb), f.a, f.pa].sort(), added: [f.a, f.pa] }));
    return { game, ctx: plantRoutes(ctx, plant.id, { ...f.result, runs: { ...runs, decks } }) };
  },
};

export default plant;
