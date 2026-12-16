// Hue spread (DESIGN 7.3; L58): the cast's red-plus-orange share at most that of real pictures of the style the owner
// named. The owner: "all of your designs are primarily orange/black". Printed beside it, deciding nothing: every
// band against the references plus the margin (5 points†, `art.hue-margin`) and the dominant hue.

import type { Check } from "../types.ts";
import { runParts } from "./run.ts";

const check: Check = {
  id: "art.hue-spread",
  rows: ["L58"],
  level: "data",
  cls: "band",
  holds: { stage: false, why: "a measure of colour" },
  stages: ["T6", "G1", "G3", "F1"],
  target: "art.hue-spread",
  plants: ["art.discarded-orange", "art.partial-read"],
  // At least one cast picture an enemy: a batch that shows fewer has not shown the cast.
  least: (plan) => plan.counts["enemies"] ?? 1,
  run: (game, ctx) => runParts("art.hue-spread", ["hue"], { hue: "L58" }, game, ctx),
};

export default check;
