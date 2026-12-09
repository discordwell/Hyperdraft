// A result the job runner did not write as it stands (the HE check, 2026-12-09: the result file was unsigned, so a
// result typed by hand, or a sound one copied over a red one, passed). Planted: the join's signed result with a red
// gameplay loop, edited to green after it was signed.

import type { Plant } from "../../checks/types.ts";
import type { HeadRecord } from "../../checks/jobs/one-head.check.ts";
import { plantResult } from "../players/job-base.ts";
import { signed, soundHead } from "./head-base.ts";

const plant: Plant = {
  id: "jobs.one-head-unsigned",
  rows: ["P10"],
  what: "the join's result was signed with its gameplay loop red, then edited to read green",
  async make(game, ctx) {
    const red = signed(ctx, await soundHead(game, ctx, "J1", (r) => ({ ...r, green: false, steps: r.steps.map((s) => (s.step === "game" ? { ...s, green: false, code: 1 } : s)) })));
    const m = red.measured as HeadRecord;
    const edited = { ...red, measured: { ...m, green: true, steps: m.steps.map((s) => ({ ...s, green: true, code: 0 })) } };
    return { game, ctx: plantResult(ctx, plant.id, "J1", edited) };
  },
};

export default plant;
