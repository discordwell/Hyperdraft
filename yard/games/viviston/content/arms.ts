// Stand-in arms: five plain ones to begin with, and one of three odd ones after each of the first two bosses.

import type { Arm } from "../rules/types.ts";
import type { AnyUse } from "./verbs.ts";

export const ARMS = {
  plain: { looks: "arm" },
  claw: { looks: "claw", always: [{ v: "harder", n: 1 }] },
  longarm: { looks: "tendril", always: [{ v: "lifts", n: 1 }, { v: "draws", n: 1 }] },
  fist: { looks: "arm", when: [{ on: "turnBegun", does: [{ v: "sweep", n: 2 }] }] },
  surgeonsarm: { looks: "arm", when: [{ on: "fightWon", does: [{ v: "heal", n: 5 }] }] },
  lantern: { looks: "eye", always: [{ v: "shown", n: 1 }] },
  crane: { looks: "arm", always: [{ v: "strips", n: 1 }] },
} as const satisfies Record<string, Arm<AnyUse>>;
