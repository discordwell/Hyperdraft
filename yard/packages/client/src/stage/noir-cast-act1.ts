// The bodies of Act 1's own people, by enemy id: whose figure each one is, in what cloth, build and hat (noir-cast.ts).

import type { Body } from "./noir-cast.ts";

export const act1Bodies: Readonly<Record<string, Body>> = {
  mr_plumb: { like: "butler", cut: [0x3f4a3c, 0x8d9a76, 0.8, "felt", 0.16] },
  mr_osgood: { like: "coyle", cut: [0x2b2a33, 0xb9b2a4, 1.12, "derby", -0.03] },
  arne_skog: { like: "peacoat", cut: [0x3d6277, 0xb9d3dc, 1.34, "cap", 0.05] },
  captain_royce: { like: "benny", cut: [0x23335f, 0xd9b45a, 1.62, "police", 0.0] },
  royces_patrolman: { like: "flatfoot" },
  major_farrell: { like: "usher", cut: [0x8e2430, 0xf0c869, 1.16, "", -0.06] },
  duchess: { like: "mastiff", beast: true },
  gate_bull: { like: "yard_bull" },
  victor: { like: "gus", cut: [0x54351f, 0x8a5c36, 1.75, "bear", 0.26], beast: true },
};
