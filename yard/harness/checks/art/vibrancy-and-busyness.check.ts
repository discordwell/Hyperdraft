// Vibrancy and busyness (DESIGN 7.3; L57): "I love the vibrancy of B I just wish it weren't so busy". The cast's
// chroma inside the references' spread and its strong colour at least the picked style's; every plate's edge share
// in the figure band at most that of the screens the owner accepted. Both lines are the owner's (`art.vibrancy`,
// `art.busyness`); the record names the first.

import type { Check } from "../types.ts";
import { runParts } from "./run.ts";

const check: Check = {
  id: "art.vibrancy-and-busyness",
  rows: ["L57"],
  level: "data",
  cls: "band",
  holds: { stage: false, why: "a measure of colour and busyness" },
  stages: ["T6", "G1", "G3", "F1"],
  target: "art.vibrancy",
  plants: ["art.discarded-dull", "art.busy-original", "art.partial-read"],
  least: (plan) => plan.counts["enemies"] ?? 1,
  run: (game, ctx) => runParts("art.vibrancy-and-busyness", ["vibrancy", "busyness"], { vibrancy: "L57", busyness: "L57" }, game, ctx),
};

export default check;
