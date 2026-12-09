// A one-head job that refused a part the gate does not know (the HD check's finding on the pilot's gate, 2026-12-09: a
// gate that lists every refusal passes a job that refused anything).

import type { Plant } from "../../checks/types.ts";
import { plantHead } from "./head-base.ts";

const plant: Plant = {
  id: "jobs.one-head-refused",
  rows: ["P10"],
  what: "the integration's job refused the whole game in a browser, beside its known refusal",
  async make(game, ctx) {
    const at = await plantHead(game, ctx, plant.id, "F6", undefined, (known) => [...known, { part: "the whole game in a real browser", tool: "a browser" }]);
    return { game, ctx: at };
  },
};

export default plant;
