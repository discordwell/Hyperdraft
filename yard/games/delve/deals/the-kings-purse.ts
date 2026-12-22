// A stand-in (2026-12-22), until the wagers being designed are written: gold on the first morning for a dearer forge.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";

export const THE_KINGS_PURSE: DealFile = {
  name: "The King's Purse",
  face: "You start with 300 gold. Raising a card at the forge costs 2 more ore.",
  sets: { "economy.startGold": 300, "tuning.mech.course.forgeOre": COURSE_TUNING.forgeOre.map((n) => n + 2) },
};
