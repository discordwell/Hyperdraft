// Weather (DESIGN 7.3; L59): the places where it rains, and their share. A census: "we just don't want rain all the
// time! Occasionally is good!" names no share, so none is a target.

import type { Check } from "../types.ts";
import { runParts } from "./run.ts";

const check: Check = {
  id: "art.weather",
  rows: ["L59"],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a census" },
  stages: ["G3", "F1"],
  plants: ["art.always-raining"],
  run: (game, ctx) => runParts("art.weather", ["weather"], {}, game, ctx),
};

export default check;
