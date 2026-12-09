// A variant whose runs do not all end: every step green at one head, and one variant's random runs capped.

import type { Plant } from "../../checks/types.ts";
import { plantHead, withVariants } from "./head-base.ts";

const plant: Plant = {
  id: "jobs.one-head-variant-stalls",
  rows: ["P10"],
  what: "the variants' job is green at one head, and three of a variant's runs never ended",
  async make(given, ctx) {
    const game = withVariants(given);
    const at = await plantHead(game, ctx, plant.id, "F4", (r) => ({ ...r, measured: (r.measured ?? []).map((m, i) => (i === 1 ? { ...m, kept: { runs: 20, won: 2, capped: 3 } } : m)) }));
    return { game, ctx: at };
  },
};

export default plant;
