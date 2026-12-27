// Stand-in salvage: what lies in a wreck field beside the parts, and the hands each wants.

import type { Salvage } from "../rules/types.ts";
import type { RunUse } from "./verbs.ts";

export const SALVAGE = {
  crate: { hands: 1, does: [{ v: "containers", n: 1 }] },
  stack: { hands: 3, does: [{ v: "containers", n: 4 }] },
  larder: { hands: 2, does: [{ v: "heal", n: 14 }] },
  keel: { hands: 4, does: [{ v: "racks", n: 2 }] },
  logbook: { hands: 1, does: [{ v: "next", how: "unseen" }] },
  surgery: { hands: 3, does: [{ v: "further" }] },
  tank: { hands: 2, does: [{ v: "bloodMax", n: 5 }] },
  beacon: { hands: 2, does: [{ v: "lights", n: 2 }] },
} as const satisfies Record<string, Salvage<RunUse>>;
