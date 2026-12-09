// X4b check: the cut's plan as T4 would write it from the mechanic document's section 17 (recipe step 1).
import type { Plan } from "../../../harness/checks/types.ts";

export const plan: Plan = {
  source: "yard/games/x4bcut/bible/plan.ts",
  counts: { acts: 3, seamsPerFight: 1 },
  mechanics: { defining: "course", risk: "noise" },
  archetypes: ["edge", "mason", "lamplight", "lode"],
  hub: ["the bunk", "the forge", "the counter", "the house"],
  growth: ["the course's length", "the ladder", "the row", "what stands", "keepsakes and the house"],
};
