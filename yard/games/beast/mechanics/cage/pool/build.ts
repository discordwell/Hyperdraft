// The Build: bars kept past a door, then spent (A3 r1 synthesis 5.8; LN256; the run's results/A3/r1/p1/contract.md):
// P-build's cards, at the shape content/pool/skeleton.ts names, with the synthesis's draft numbers as its fixer amended
// them (results/A3/r1/p0/fixer.md: F2's floors and Carry the Set, F5's count, F7's Not You). Every number is a draft
// number, set high so tuning comes down from strong. The family's words are mechanics/cage/ops/build.ts.
//
// The count is "your bars". Every door takes every bar (promise 5), so the count's height comes from the keepers the
// player arranges (F5): Scaffolding keeps the bars for the fight, Measure Twice for the turn, and Not You and Brace
// Yourself keep a short cage's door from taking them all in a burst. Double Up and Deluxe Cage multiply them; Rattle the
// Bars, Behind the Bars, Cage Match and Carry the Set spend one coin for another; Check the Locks reads them.
//
// The probe's five (Double Up, Rattle the Bars, Behind the Bars, Check the Locks, Scaffolding) keep their keys and their
// place in the pack's order (cards.ts `PROBE_ORDER`); the pool's seven follow them.

import type { Kind } from "../kind.ts";
import { block, c, face, up } from "../kind.ts";

const route = { group: "build", route: "build" } as const;

export const BUILD_KINDS = {
  // T5 r5 triage F4: its better face was its base, so Ruth's page sold nothing. A3 r1 (synthesis 5.8, d1 201): a floor of
  // bars before it doubles at both faces, so drawn with no bars up it is not a blank (promise 17).
  double_up: { name: "Double Up", ...route, role: "multiplier", aimed: false, rarity: "uncommon", base: face(0, c("bars", 3), c("double")), upgraded: face(0, c("bars", 6), c("double")) },
  rattle: { name: "Rattle the Bars", ...route, role: "converter", aimed: false, rarity: "uncommon", base: face(0, c("rattle", 50)), upgraded: face(0, c("rattle", up(50))) },
  behind: { name: "Behind the Bars", ...route, role: "converter", aimed: false, rarity: "uncommon", base: face(0, c("behind", 50)), upgraded: face(0, c("behind", up(50))) },
  // The fixer's F2: a reader's floor, a card drawn whatever the bars, before it reads them.
  check_locks: { name: "Check the Locks", ...route, role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("draw", 1), c("drawByBars", 8)), upgraded: face(0, c("draw", 1), c("drawByBars", 6)) },
  // Synthesis 5.8 (d2 384): rare to uncommon, the Build's keeper for the fight. Its copies stack (B5) in rules.ts.
  scaffolding: { name: "Scaffolding", ...route, role: "maker", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(0, c("scaffold"), c("bars", 4)), upgraded: face(0, c("scaffold"), c("bars", 6)) },
  // The keeper for a turn (d2 379; takes d1 Spare Parts 205).
  measure: { name: "Measure Twice", ...route, role: "maker", aimed: false, rarity: "common", base: face(0, c("bars", 5), c("spareTurn")), upgraded: face(0, c("bars", 8), c("spareTurn")) },
  // A held door this turn at a bar's price of 1 (d2 387; takes d1 Lean on It's re-face 197).
  brace: { name: "Brace Yourself", ...route, role: "maker", aimed: false, rarity: "uncommon", base: face(0, block(6), c("cheapHold", 1)), upgraded: face(0, block(9), c("cheapHold", 1)) },
  // The fixer's F7: the least pusher goes back out at half its nerve, not Cornered and no burst (d2 388).
  not_you: { name: "Not You", ...route, role: "maker", aimed: false, rarity: "uncommon", base: face(0, c("releaseOne"), c("bars", 4)), upgraded: face(0, c("releaseOne"), c("bars", 6)) },
  // The fixer's F2: a converter, half his Block into bars (all of it at its better face), the Block spent (cx U38; LN141).
  carry_set: { name: "Carry the Set", ...route, role: "converter", aimed: false, rarity: "uncommon", base: face(1, c("bars", 7), c("blockToBars", 50)), upgraded: face(1, c("bars", 7), c("blockToBars", 100)) },
  // Every bar down as Fright on one thing (d2 390; takes Look, Don't Touch d2 385 and Show Them the Cage d1 206).
  cage_match: { name: "Cage Match", ...route, role: "converter", aimed: true, rarity: "rare", base: face(0, c("aimRattle", 100)), upgraded: face(0, c("aimRattle", 150)) },
  // Every bars card puts up half again, twice as many at its better face (d1 208; takes Rebar d1 426 and Paper Walls cx 309); the fixer's F2 floor after it.
  deluxe_cage: { name: "Deluxe Cage", ...route, role: "multiplier", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(0, c("barsUp", 50), c("bars", 4)), upgraded: face(0, c("barsUp", 100), c("bars", 4)) },
} as const satisfies Record<string, Kind>;
