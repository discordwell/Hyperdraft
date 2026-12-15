// Coverage (DESIGN 7.2, 7.3; L110; "Every new monster needs a new skin"): every enemy and person has a picture of its
// own, and a stand-in drawn in code or another's painting fails; every place and panel the game lists has a picture
// (a place may be staged on another's plate); a card or relic with none is drawn in code and listed.

import type { Check } from "../types.ts";
import { runParts } from "./run.ts";

const check: Check = {
  id: "art.coverage",
  rows: ["L110"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a picture missing or shared; the game plays" },
  // Not G1: its gate holds the pilot (DESIGN 2.2: "the art checks of 7.3 on the pilot"), some 30 pictures, which no
  // game's every content key fits; G3's gate is "every content key has a picture" (HB, 2026-12-08).
  stages: ["G3", "J1", "F1"],
  plants: ["art.enemy-standin", "art.place-missing"],
  // Every content key: each enemy, person, card and relic at least.
  least: (plan) => ["enemies", "people", "cards", "relics"].reduce((n, k) => n + (plan.counts[k] ?? 0), 0),
  run: (game, ctx) => runParts("art.coverage", ["coverage"], { coverage: "L110" }, game, ctx),
};

export default check;
