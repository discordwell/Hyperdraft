// The bodies of Act 3's own people, by enemy id: whose figure each one is, in what cloth, build and hat (noir-cast.ts).

import type { Body } from "./noir-cast.ts";

export const act3Bodies: Readonly<Record<string, Body>> = {
  // The Wrong Husband: one man twice in his shirt and braces, and then the thing that was wearing him, thinner and grayer.
  janos_sabo: { like: "sandhog", cut: [0x6f7f4a, 0xd9cf9a, 1.12, "cap", 0.1] },
  the_wrong_one: { like: "hollow_man", cut: [0x55603f, 0xa9a98a, 1.12, "cap", 0.16] },
  // Strand at My Door: a lieutenant in a brown overcoat, bareheaded, and the guest off the stairs.
  lt_strand: { like: "precinct_dick", cut: [0x7a5a3a, 0xd0a878, 1.06, "", 0.04] },
  guest_on_the_stairs: { like: "masked_guest" },
  // The Undertaker: Crale stooped and kindly, and four men of one height.
  amos_crale: { like: "professor", cut: [0x2c2a33, 0x7d7788, 0.9, "derby", 0.16] },
  pallbearer: { like: "precinct_dick", cut: [0x2a2d3a, 0x6b7084, 1.12, "derby", 0.06] },
  // Pruitt Against the Ashworth Trust: the Alderman himself, and whoever stands up for him.
  ashworth_in_court: { like: "ashworth" },
  gallery_guest: { like: "masked_guest" },
  // The Midnight Incline: Ashworth, the man with the punch, and the five along the wall as they get up for him, gray.
  ashworth_at_the_top: { like: "ashworth" },
  the_conductor: { like: "flatfoot", cut: [0x55505f, 0xa7a0b4, 1.1, "police", 0.06] },
  nell_asleep: { like: "nightbird", cut: [0x6d4a52, 0xb89aa0, 0.86, "", 0.2] },
  doc_asleep: { like: "professor", cut: [0x5a5660, 0xa9a4b0, 0.86, "", 0.24] },
  rosa_asleep: { like: "nightbird", cut: [0x574a68, 0xa596b8, 0.8, "cloche", 0.18] },
  tuesday_asleep: { like: "ragpicker", cut: [0x6b655c, 0xb3ab9c, 0.84, "felt", 0.34] },
  ida_asleep: { like: "nightbird", cut: [0x4c5a5c, 0x9aabac, 0.9, "", 0.24] },
  // The Quiet House: the matron, broad, in white and starch, and four in their nightshirts with their chins down.
  matron_pruce: { like: "nightbird", cut: [0xb9c0c8, 0xf2f4f0, 1.12, "", 0.02] },
  ward_sleeper: { like: "hollow_man", cut: [0x8f97a6, 0xd9dde4, 0.96, "", 0.34] },
  // The Croupier: a green shade and a black waistcoat. The Other Mr. Sloane: you, in a colder light. The bailiff, stout and
  // correct in a derby, and two men who lift things.
  valentine_orr: { like: "bookkeeper", cut: [0x242536, 0xf0e6d2, 0.92, "shade", 0.02] },
  the_other_sloane: { like: "hero", cut: [0x5f7899, 0xb9d2ee, 1, "felt", 0.02] },
  ezra_lott: { like: "precinct_dick", cut: [0x4b3f34, 0xa08a6c, 1.26, "derby", 0.05] },
  the_bailiffs_mover: { like: "goon", cut: [0x5d6a58, 0xa9b89a, 1.3, "cap", 0.16] },
  // Forty Men at the Pay Window: a lamp on his cap, and forty years of water in his sleeves.
  drowned_miner: { like: "deep_shift", cut: [0x3f5a5e, 0x9cc4bd, 0.95, "lamp", 0.22] },
  // Dead Letter Office: a postmaster in dark blue, and men in eyeshades. After Hours at Lindauer's: evening clothes, on nobody.
  dedrick_loom: { like: "professor", cut: [0x2f3f63, 0x8c9cc0, 0.9, "police", 0.14] },
  night_sorter: { like: "bookkeeper", cut: [0x3f4d66, 0xe8e0cc, 0.94, "shade", 0.12] },
  // The Funhouse: you, in a longer coat.
  man_in_the_glass: { like: "hero", cut: [0x7d8fa3, 0xdfe9f2, 0.8, "felt", 0.02] },
  // The Free Clinic: orderlies in white. Around the Block: four men in one gray coat.
  orderly: { like: "bouncer", cut: [0xaab4bd, 0xf4f6f2, 1.4, "bald", 0.06] },
  man_in_gray: { like: "torpedo", cut: [0x7e828c, 0xc9ccd3, 0.98, "felt", 0.03] },
  // The Wake: five in black crepe.
  hired_mourner: { like: "chorister", cut: [0x1c1a22, 0x4a4654, 0.96, "", 0.12] },
  // The Dead Cart: one of the League's, in what they buried him in.
  cart_passenger: { like: "hollow_man" },
  window_dummy: { like: "masked_guest", cut: [0x1f1d2b, 0xf1e8dc, 0.9, "", 0] },
};
