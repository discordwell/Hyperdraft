// The HD check's walk (2026-12-09): F6's gate passed although its job's `yard check --all` never ran. Planted: the
// integration's result holds no checks step, and its build step was stopped before it exited.

import type { Plant } from "../../checks/types.ts";
import { plantHead } from "./head-base.ts";

const plant: Plant = {
  id: "jobs.one-head-unrun",
  rows: ["P10"],
  what: "the integration's result has no step for every gating check, and its build step never exited",
  async make(game, ctx) {
    const at = await plantHead(game, ctx, plant.id, "F6", (r) => ({ ...r, steps: r.steps.filter((s) => s.step !== "checks").map((s) => (s.step === "build" ? { ...s, green: false, code: null, tail: ["killed"] } : s)) }));
    return { game, ctx: at };
  },
};

export default plant;
