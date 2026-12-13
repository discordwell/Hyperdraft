// A count the screen keeps that nothing reads (row LN172; the third game's days on the door, which paid only at a hundred
// no fight reached): the fixture's watch keeps a tally that rises as each turn starts and that no rule and no card reads.
// `content.counts-explained` must fail it.

import type { Plant } from "../../checks/types.ts";
import { HEAT, stokers, watchCount, withWatch } from "./counts-base.ts";

const TALLY = watchCount("tally", "The tally counts the days the door has held.", { raisedBy: ["turn"], loweredBy: [], does: [] });

const plant: Plant = {
  id: "content.count-idle",
  rows: ["LN172"],
  what: "a tally the screen keeps, raised as each turn starts, that no rule and no card reads",
  async make(game, ctx) {
    return { game: withWatch(game, [HEAT, TALLY], ["heat"], stokers("heat"), ["tally"]), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
