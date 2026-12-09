// A join whose graphics loop is red at the one head: the job records it and goes on, and the gate must read it.

import type { Plant } from "../../checks/types.ts";
import { plantHead } from "./head-base.ts";

const plant: Plant = {
  id: "jobs.one-head-red",
  rows: ["P10"],
  what: "the join's job ran every step at one head, and its gameplay loop exited 1",
  async make(game, ctx) {
    const red = await plantHead(game, ctx, plant.id, "J1", (r) => ({ ...r, green: false, steps: r.steps.map((s) => (s.step === "game" ? { ...s, green: false, code: 1, failed: ["FAIL fast-tests"], tail: ["FAIL fast-tests"] } : s)) }));
    return { game, ctx: red };
  },
};

export default plant;
