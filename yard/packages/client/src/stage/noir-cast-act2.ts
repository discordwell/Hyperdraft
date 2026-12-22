// The bodies of Act 2's own people, by enemy id: whose figure each one is, in what cloth, build and hat (noir-cast.ts).

import type { Body } from "./noir-cast.ts";

export const act2Bodies: Readonly<Record<string, Body>> = {
  // The Mayor's Special: Hale in his sash, and the people who clap.
  mayor_hale_special: { like: "hale" },
  bandsman: { like: "flatfoot", cut: [0xa8322f, 0xf0c25a, 0.95, "police", 0.02] },
  committee_lady: { like: "nightbird", cut: [0x4b5f86, 0xc9d3ea, 0.98, "cloche", 0.03] },
  well_wisher: { like: "picket_captain", cut: [0x8a7a4a, 0xe5d49a, 0.92, "cap", 0.1] },
  // Going Up: a clerk under an eyeshade, and an alderman who fills the car.
  tax_clerk: { like: "bookkeeper", cut: [0x6d7a74, 0xb9c4b4, 0.72, "shade", 0.16] },
  alderman_fitch: { like: "hale", cut: [0x7a2f36, 0xd9a566, 1.72, "derby", -0.05] },
  // One of Each: the ward heeler, and one dead man with a stack of hats.
  honest_abe_zucker: { like: "precinct_dick", cut: [0x7a2c4e, 0xf0b37a, 1.2, "derby", 0.02] },
  repeater: { like: "goon", cut: [0x5d6b52, 0xa9b48c, 0.92, "felt", 0.2] },
  // The Other Detective: Miss Toole, of the Toole Agency, in a better coat than his.
  miss_vera_toole: { like: "nightbird", cut: [0x2f6b62, 0xf0d9a0, 0.96, "felt", -0.05] },
  // Nobody Move: a thin man in a good suit, and the clerk he stands behind.
  lonnie_pike: { like: "torpedo", cut: [0x7d8a3e, 0xe9d58c, 0.9, "derby", 0.02] },
  agnes_bloor: { like: "nightbird", cut: [0x9aa7c7, 0xf4efe2, 0.8, "", 0.1] },
  // On the Book: a storekeeper in sleeve garters, and the clerk he keeps for the slow payers.
  mr_pope: { like: "bookkeeper", cut: [0x7b6a48, 0xe6cf9c, 1.12, "shade", 0.05] },
  axe_handle_clerk: { like: "goon", cut: [0x4f6a63, 0xa8bfa6, 0.98, "shade", 0.12] },
  // The Powder Shed: Rusk, singed, with one hand and a half.
  halfhand_rusk: { like: "picket_captain", cut: [0x8c4a2c, 0xf0a860, 0.98, "knit", 0.18] },
};
