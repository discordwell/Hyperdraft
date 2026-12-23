// Whose figure each of Act 2's people stands in while no body is named for him (`char.<id>.idle`), by enemy id, and in what cloth, build and hat (noir-cast.ts).

import type { Body } from "./noir-cast.ts";

export const act2Bodies: Readonly<Record<string, Body>> = {
  mayor_hale_special: { like: "hale" },
  dock_boss: { like: "bootlegger" },
  raid_sergeant: { like: "precinct_dick" },
  man_at_the_switch: { like: "precinct_dick" },
  axe_handle_clerk: { like: "goon", cut: [0x4f6a63, 0xa8bfa6, 0.98, "shade", 0.12] },
  hale_1929: { like: "hale", cut: [0x1f2436, 0xe7e2d2, 1.14, "felt", -0.05] },
  special_deputy: { like: "goon", cut: [0x6f5a3c, 0xd8c08a, 1, "derby", 0.12] },
  ore_car_man: { like: "deep_shift" },
  breakwater_bootlegger: { like: "bootlegger", cut: [0x4d5a3a, 0xb9b07a, 1.2, "knit", 0.14] },
  breakwater_torpedo: { like: "torpedo" },
  alden_rooke: { like: "professor", cut: [0x2c2a3c, 0xd9c79a, 1.16, "", -0.03] },
  court_deputy: { like: "flatfoot" },
  the_owls_doorman: { like: "bouncer" },
  roxy_dick: { like: "precinct_dick" },
  roxy_torpedo: { like: "torpedo" },
  pier_diver: { like: "diver" },
  gate_guard: { like: "flatfoot" },
  ferry_bootlegger: { like: "bootlegger" },
  dutchs_torpedo: { like: "torpedo", cut: [0x23222b, 0xd9d4c7, 1, "felt", 0.02] },
};
