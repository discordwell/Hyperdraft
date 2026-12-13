// Two counts for one job (row LN174; the third game's pot, "basically just bars"): the fixture's watch keeps heat and a
// second count, glow, raised by cards of its own and taken from every foe as each turn starts, as heat is. Either stands
// in for the other. `content.count-twice` must fail the pair together.

import type { Plant } from "../../checks/types.ts";
import { HEAT, stokers, watchCount, withWatch } from "./counts-base.ts";

const GLOW = watchCount("glow", "As each turn starts, every foe loses as much health as there is glow.", { raisedBy: ["card"], loweredBy: [], does: [{ move: "hurts", when: "turn-start" }] }, "heat");

const plant: Plant = {
  id: "content.count-twice",
  rows: ["LN174"],
  what: "a second count, glow, raised by cards of its own and taken from every foe as each turn starts, as heat is",
  async make(game, ctx) {
    return { game: withWatch(game, [HEAT, GLOW], ["heat", "glow"], [...stokers("heat"), ...stokers("glow")]), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
