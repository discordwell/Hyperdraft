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
  // Election Night: the same man three times over, each in his own year's coat, and whoever he swears in.
  hale_1889: { like: "hale", cut: [0x4a4458, 0xcdb98f, 1.34, "", 0.04] },
  hale_1909: { like: "hale", cut: [0x8b93a4, 0xe4e6ea, 1, "", -0.02] },
  hale_1929: { like: "hale", cut: [0x1f2436, 0xe7e2d2, 1.14, "felt", -0.05] },
  special_deputy: { like: "goon", cut: [0x6f5a3c, 0xd8c08a, 1, "derby", 0.12] },
  // Soldier Dace: a heavyweight in an army robe, and the man with his bottle.
  soldier_dace: { like: "bouncer", cut: [0x5d6638, 0xc9b27a, 1.5, "bald", 0.03] },
  sweets_malloy: { like: "bookkeeper", cut: [0x8c5a72, 0xf0c8a4, 1.18, "cap", 0.1] },
  // The Women at the Gate: the men on the ore car. The Breakwater Light: a crew unloading, and the keeper who hasn't noticed.
  ore_car_man: { like: "deep_shift" },
  breakwater_bootlegger: { like: "bootlegger", cut: [0x4d5a3a, 0xb9b07a, 1.2, "knit", 0.14] },
  breakwater_torpedo: { like: "torpedo" },
  // The Wire Chief: a thin man who has not been up the stairs in a while. Yes or No: counsel for the company, and the county's men.
  cyril_voss: { like: "bookkeeper", cut: [0x3f5a56, 0xb7d3c4, 0.84, "shade", 0.18] },
  alden_rooke: { like: "professor", cut: [0x2c2a3c, 0xd9c79a, 1.16, "", -0.03] },
  court_deputy: { like: "flatfoot" },
  // Knock Three Times: the man on the Owl's step. The Old Man's Last Box: a watchman with his lamp.
  the_owls_doorman: { like: "bouncer" },
  perley_hoyt: { like: "lamplighter" },
  jimmy_zelenko: { like: "debtor", cut: [0x6b5b45, 0xd8c7a0, 0.9, "cap", 0.22] },
  captain_nye: { like: "yard_bull", cut: [0x24405a, 0xe8d9a8, 1.14, "police", 0.06] },
  // The Roxy: whoever is after the man in the cheap seats. Air: one of the mayor's divers, off duty from standing by him.
  roxy_dick: { like: "precinct_dick" },
  roxy_torpedo: { like: "torpedo" },
  pier_diver: { like: "diver" },
  // Everybody Sit Down: a family in evening clothes, and the doctor who signed for the old man.
  julian_voorhees: { like: "torpedo", cut: [0x2b2f45, 0xf0e6d2, 0.92, "", -0.05] },
  mrs_voorhees: { like: "nightbird", cut: [0x5b3b63, 0xe9dfe8, 1.06, "", 0.02] },
  voorhees_cousin_1: { like: "bookkeeper", cut: [0x7a7440, 0xe8ddaa, 1.04, "", 0.04] },
  voorhees_cousin_2: { like: "nightbird", cut: [0x3f6b5c, 0xd6eadb, 0.92, "cloche", 0] },
  family_doctor: { like: "professor", cut: [0x4a3f38, 0xd9cbb4, 1.1, "", 0.06] },
  // The Judge's Private Bottle: the judge at his desk, and two nephews who see people out.
  judge_birdsall: { like: "judge_amory" },
  judges_nephew_1: { like: "bouncer", cut: [0x3c4a5e, 0xd8cdb8, 1.2, "", 0.04] },
  judges_nephew_2: { like: "goon", cut: [0x5e4a3c, 0xe2d3b0, 1.06, "derby", 0.08] },
  // The Numbers Man, round with nickels. The Bag Man: three of one suit and one hat, so nobody can say which.
  the_numbers_man: { like: "bookkeeper", cut: [0x6a4b7c, 0xf0cf7a, 1.36, "derby", 0.06] },
  man_with_a_bag: { like: "bookkeeper", cut: [0x4d5562, 0xc8b48a, 1, "felt", 0.12] },
  // Bread over the Wall: the man on the gate. Too Heavy: two men on a crate they won't leave.
  gate_guard: { like: "flatfoot" },
  ferry_bootlegger: { like: "bootlegger" },
  // Dutch Albrecht's Funeral: two gangs in black, and a cousin who has been at the wake since noon.
  dutchs_torpedo: { like: "torpedo", cut: [0x23222b, 0xd9d4c7, 1, "felt", 0.02] },
  narrows_man: { like: "peacoat" },
  cousin_otto: { like: "debtor", cut: [0x4b2f3a, 0xe3c39c, 1.16, "", 0.2] },
};
