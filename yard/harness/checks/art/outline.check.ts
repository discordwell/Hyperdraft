// Outlines (DESIGN 7.3; ask T6-outline): a figure on a composed screen that loses its outline on its ground fails.
// For each figure of a screen's mask (`masks/<file>`, written by the stage that composed it), the difference between
// the local means just inside and just outside its alpha edge: its median at least, and its share of the edge under
// the line at most, those of the figures the game's references record (`accepted.outline`). It reads the same folder
// as `art.screens`. The slice (T7) is not held to it: its screens are the client's, which writes no masks.

import type { Check } from "../types.ts";
import { runParts, screensSource } from "./run.ts";

const check: Check = {
  id: "art.outline",
  rows: ["L57"],
  level: "data",
  cls: "band",
  holds: { stage: false, why: "a measure of outline" },
  stages: ["G1", "G3", "F1"],
  target: "art.outline",
  plants: ["art.lost-outline"],
  // A fight stands at least the hero and one enemy.
  least: () => 2,
  run: (game, ctx) => runParts("art.outline", ["outline"], { outline: "L57" }, game, ctx, screensSource),
};

export default check;
