// Whose figure each of Act 3's people stands in while no body is named for him (`char.<id>.idle`), by enemy id, and in what cloth, build and hat (noir-cast.ts).

import type { Body } from "./noir-cast.ts";

export const act3Bodies: Readonly<Record<string, Body>> = {
  guest_on_the_stairs: { like: "masked_guest" },
  man_at_the_fire: { like: "guest_from_below" },
  dummy_in_the_door: { like: "window_dummy" },
  ashworth_in_court: { like: "ashworth" },
  gallery_guest: { like: "masked_guest" },
  ashworth_at_the_top: { like: "ashworth" },
  nell_asleep: { like: "nightbird", cut: [0x6d4a52, 0xb89aa0, 0.86, "", 0.2] },
  doc_asleep: { like: "professor", cut: [0x5a5660, 0xa9a4b0, 0.86, "", 0.24] },
  rosa_asleep: { like: "nightbird", cut: [0x574a68, 0xa596b8, 0.8, "cloche", 0.18] },
  tuesday_asleep: { like: "ragpicker", cut: [0x6b655c, 0xb3ab9c, 0.84, "felt", 0.34] },
  ida_asleep: { like: "nightbird", cut: [0x4c5a5c, 0x9aabac, 0.9, "", 0.24] },
  ward_sleeper: { like: "hollow_man", cut: [0x8f97a6, 0xd9dde4, 0.96, "", 0.34] },
  the_other_sloane: { like: "hero", cut: [0x5f7899, 0xb9d2ee, 1, "felt", 0.02] },
  night_sorter: { like: "bookkeeper", cut: [0x3f4d66, 0xe8e0cc, 0.94, "shade", 0.12] },
  orderly: { like: "bouncer", cut: [0xaab4bd, 0xf4f6f2, 1.4, "bald", 0.06] },
  hired_mourner: { like: "chorister", cut: [0x1c1a22, 0x4a4654, 0.96, "", 0.12] },
  cart_passenger: { like: "hollow_man" },
  window_dummy: { like: "masked_guest", cut: [0x1f1d2b, 0xf1e8dc, 0.9, "", 0] },
};
