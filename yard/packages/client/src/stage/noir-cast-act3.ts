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
  // Forty Men at the Pay Window: a lamp on his cap, and forty years of water in his sleeves.
  drowned_miner: { like: "deep_shift", cut: [0x3f5a5e, 0x9cc4bd, 0.95, "lamp", 0.22] },
};
