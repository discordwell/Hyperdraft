// A stand-in (2026-12-22), until the sponsors being designed are written: money on the first day for the heal between acts.

import type { DealFile } from "../../../packages/core/src/index.ts";

export const PAID_UP_FRONT: DealFile = {
  name: "Paid Up Front",
  face: "You start with 120 prize money. You get no health back between acts.",
  sets: { "economy.startGold": 120, "economy.bossHealMissing.regular": 0, "economy.bossHealMissing.hard": 0 },
};
