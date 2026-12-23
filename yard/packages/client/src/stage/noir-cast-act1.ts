// The bodies of Act 1's own people, by enemy id: whose figure each one is, in what cloth, build and hat (noir-cast.ts).

import type { Body } from "./noir-cast.ts";

export const act1Bodies: Readonly<Record<string, Body>> = {
  bull_on_the_take: { like: "yard_bull" },
  wagon_cop: { like: "yard_bull" },
  mr_plumb: { like: "butler", cut: [0x3f4a3c, 0x8d9a76, 0.8, "felt", 0.16] },
  mr_osgood: { like: "coyle", cut: [0x2b2a33, 0xb9b2a4, 1.12, "derby", -0.03] },
  arne_skog: { like: "peacoat", cut: [0x3d6277, 0xb9d3dc, 1.34, "cap", 0.05] },
  captain_royce: { like: "benny", cut: [0x23335f, 0xd9b45a, 1.62, "police", 0.0] },
  royces_patrolman: { like: "flatfoot" },
  major_farrell: { like: "usher", cut: [0x8e2430, 0xf0c869, 1.16, "", -0.06] },
  duchess: { like: "mastiff", beast: true },
  gate_bull: { like: "yard_bull" },
  gravedigger: { like: "sandhog" },
  // Three sizes of brother (assets/acts/act1.ts `tall`), and three faces, since two of them stand on the case's steps.
  big_pat: { like: "goon" },
  little_pat: { like: "mugger" },
  francis_mulcahy: { like: "bootlegger" },
  fingers_farrow: { like: "precinct_dick" },
  // One apron clean, and one not.
  ray_dolan: { like: "gus", cut: [0xd9d2c4, 0xf6efe0, 1.5, "bald", 0.1] },
  roy_dolan: { like: "gus", cut: [0x9b2f2c, 0xd9938a, 1.5, "bald", 0.1] },
  // A prizefighter in green trunks, a strongman under a leopard skin, a small driver, two men with lilies, a stall man
  // and a dealer under his eyeshade.
  kid_donnelly: { like: "bouncer", cut: [0x2f7a4a, 0xe8b48c, 1.18, "bald", 0.02] },
  great_magnus: { like: "gus", cut: [0xc98f3a, 0xf2c58e, 1.7, "bald", -0.05] },
  skeets_marsh: { like: "debtor", cut: [0x7a5a38, 0xd8b78a, 0.82, "cap", 0.22] },
  visitor: { like: "torpedo", cut: [0x3c4a63, 0xe8e2d4, 1, "felt", 0.03] },
  pick_hanratty: { like: "professor", cut: [0xb5533a, 0xf4e2a8, 0.92, "derby", 0.04] },
  silk_dunphy: { like: "bookkeeper", cut: [0x2f3a36, 0xf0ece0, 0.86, "shade", 0.04] },
  // Two who roll, two with a saw between them, and the Packard's three.
  nickels: { like: "pickpocket", cut: [0x6b4a7a, 0xe6d28a, 0.86, "derby", 0.12] },
  the_butcher: { like: "gus", cut: [0xd9d2c4, 0xd9938a, 1.6, "bald", 0.08] },
  sawyer: { like: "bootlegger", cut: [0x4d6b52, 0xd9b45a, 1.12, "cap", 0.1] },
  lester: { like: "debtor", cut: [0x2b2a33, 0xb9b2a4, 0.9, "cap", 0.04] },
  stitch: { like: "torpedo" },
  deaf_lou: { like: "goon" },
  // A lady with a hatchet and the two she goes for, the five on the El's stairs, a janitor and a house detective, two movers and a marshal.
  mrs_abernathy: { like: "chorister", cut: [0x24242c, 0xf2efe8, 0.96, "bun", 0.02] },
  the_doorman: { like: "bouncer" },
  stumpy_regan: { like: "debtor" },
  cable_street_tough: { like: "mugger" },
  cable_street_heavy: { like: "goon" },
  tiny_roarke: { like: "gus", cut: [0x4a5a3c, 0xc9b48a, 1.6, "cap", 0.06] },
  pops_wetzel: { like: "ragpicker" },
  gil_haskett: { like: "precinct_dick" },
  nowak_cousin: { like: "bootlegger" },
  marshal_odom: { like: "usher" },
  victor: { like: "gus", cut: [0x54351f, 0x8a5c36, 1.75, "bear", 0.26], beast: true },
};
