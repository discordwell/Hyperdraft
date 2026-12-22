// A stand-in (2026-12-22), until the wagers being designed are written: light from the first morning, and a dark that
// hears it sooner.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

export const THREE_LAMPSTONES: DealFile = {
  name: "Three Lampstones",
  face: "Lampstone is in your deck three times. The dark hears you at every 2 noise, not every 3.",
  sets: { starterDeck: [...STARTER.map(kindId), kindId("lamp"), kindId("lamp")], "tuning.mech.noise.mark": 2 },
};
