// The bodies of Act 2's own people, by enemy id: whose figure each one is, in what cloth, build and hat (noir-cast.ts).

import type { Body } from "./noir-cast.ts";

export const act2Bodies: Readonly<Record<string, Body>> = {
  // Going Up: a clerk under an eyeshade, and an alderman who fills the car.
  tax_clerk: { like: "bookkeeper", cut: [0x6d7a74, 0xb9c4b4, 0.72, "shade", 0.16] },
  alderman_fitch: { like: "hale", cut: [0x7a2f36, 0xd9a566, 1.72, "derby", -0.05] },
  // One of Each: the ward heeler, and one dead man with a stack of hats.
  honest_abe_zucker: { like: "precinct_dick", cut: [0x8a6a2c, 0xe6c273, 1.2, "derby", 0.02] },
  repeater: { like: "goon", cut: [0x5d6b52, 0xa9b48c, 0.92, "felt", 0.2] },
};
