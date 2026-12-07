// Consistency (DESIGN 7.3), within the finals tool's limits: a matte leaves one figure and no stray piece at the
// canvas's edge, every pose has its character's canvas, and every figure faces the way it is shown.

import type { Check } from "../types.ts";
import { runParts } from "./run.ts";

const check: Check = {
  id: "art.consistency",
  rows: [],
  level: "data",
  cls: "gate",
  stages: ["G1", "G3", "F1"],
  plants: ["art.stray-piece"],
  least: (plan) => plan.counts["enemies"] ?? 1,
  run: (game, ctx) => runParts("art.consistency", ["consistency"], {}, game, ctx),
};

export default check;
