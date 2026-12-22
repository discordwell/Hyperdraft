// The Lab Specimen (2026-12-22): small, and the more there are in the cage the harder each of them pushes.

import type { Foe } from "./foe.ts";

/** The push it gains for each other thing in the cage. */
const EACH = { regular: 1, hard: 2 } as const;
const each = (hard: boolean): number => (hard ? EACH.hard : EACH.regular);

export const specimen: Foe = {
  says: (hard) => `In the cage it pushes ${each(hard)} harder for each other thing in there with it.`,
  more: [
    "Anything counts, not only another Lab Specimen, and each thing counts once.",
    "The number on it while it is loose is what it would push with if it ran in now.",
    "A cell with more in it pays more too, so ask how many you have the bars for.",
  ],
  pushes: (x) => each(x.hard) * x.s.inCage.filter((uid) => uid !== x.uid).length,
};
