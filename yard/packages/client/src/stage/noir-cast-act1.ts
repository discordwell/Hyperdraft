// Whose figure each of Act 1's people stands in while no body is named for him (`char.<id>.idle`), by enemy id, and in what cloth, build and hat (noir-cast.ts).

import type { Body } from "./noir-cast.ts";

export const act1Bodies: Readonly<Record<string, Body>> = {
  bull_on_the_take: { like: "yard_bull" },
  wagon_cop: { like: "yard_bull" },
  royces_patrolman: { like: "flatfoot" },
  major_farrell: { like: "usher", cut: [0x8e2430, 0xf0c869, 1.16, "", -0.06] },
  duchess: { like: "mastiff", beast: true },
  gate_bull: { like: "yard_bull" },
  gravedigger: { like: "sandhog" },
  francis_mulcahy: { like: "bootlegger" },
  visitor: { like: "torpedo", cut: [0x3c4a63, 0xe8e2d4, 1, "felt", 0.03] },
  sawyer: { like: "bootlegger", cut: [0x4d6b52, 0xd9b45a, 1.12, "cap", 0.1] },
  stumpy_regan: { like: "debtor" },
  cable_street_tough: { like: "mugger" },
  cable_street_heavy: { like: "goon" },
  nowak_cousin: { like: "bootlegger" },
  victor: { like: "gus", cut: [0x54351f, 0x8a5c36, 1.75, "bear", 0.26], beast: true },
};
