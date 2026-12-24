// The Build: bars kept past a door, then spent (A3 r1 synthesis 5.8; LN256; the run's results/A3/r1/p1/contract.md):
// P-build's cards, at the shape content/pool/skeleton.ts names, with the synthesis's draft numbers as its fixer amended
// them (results/A3/r1/p0/fixer.md: F2's floors and Barricade, F5's count, F7's Not You). Every number is a draft
// number, set high so tuning comes down from strong. The family's words are mechanics/cage/ops/build.ts.
//
// The count is "your bars". Every door takes every bar (promise 5), so the count's height comes from the keepers the
// player arranges (F5): Scaffolding keeps the bars for the fight, No Bar Wasted past one door that needs them all, and Not You
// keeps a short cage's door from taking them all in a burst; under Brace Yourself his Block holds its part first. Double Up and Deluxe Cage multiply them; Behind the
// Bars reads them; Rattle the Bars and Barricade spend one coin for another. Check the Locks reads the doors shut, and Cage Match
// makes the push in the cage fight itself.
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
  // 2026-12-22: it took down half the bars for as much Block, so what guarded him let the cage burst: never taken in 92
  // offers. The bars stay up, and every bar is Block too.
  behind: { name: "Behind the Bars", ...route, role: "reader", aimed: false, rarity: "uncommon", base: face(0, block(4), c("blockByBars", 2)), upgraded: face(0, block(4), c("blockByBars", 1)) },
  // 2026-12-22 (the cards round): two small doors beat one big one. It read the bars, which every door takes, so it drew
  // one card and no more. Its bars are for its own cards, so nothing doubles them. The
  // coordinator, 2026-12-22, of its better face, in these words: "Put up 5 bars for each card you have drawn this turn
  // after your five." It drew 5 at two cells; it draws 3 for the same 15 bars, and pays for every other draw of the turn.
  check_locks: { name: "Check the Locks", ...route, role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("drawByCells", 1), c("barsByDrew", 3)), upgraded: face(0, c("drawByCells", 1), c("barsByDrawn", 5)) },
  // Synthesis 5.8 (d2 384): rare to uncommon, the Build's keeper for the fight. Its copies stack (B5) in ops/build.ts.
  scaffolding: { name: "Scaffolding", ...route, role: "maker", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(0, c("scaffold"), c("bars", 4)), upgraded: face(0, c("scaffold"), c("bars", 10)) },
  // 2026-12-24: a door brought to the very number of his bars costs none of them; better, one bar may be over. It kept the
  // bars a door did not need for a turn, which is Scaffolding's act.
  measure: { name: "No Bar Wasted", ...route, role: "maker", aimed: false, rarity: "common", base: face(0, c("bars", 5), c("spareExact")), upgraded: face(0, c("bars", 5), c("spareExact", 1)) },
  // 2026-12-24: every Block card of the turn is a bars card too, and guards him all the same. It made a held door cheaper, which is Doorstop's.
  brace: { name: "Brace Yourself", ...route, role: "reader", aimed: false, rarity: "common", base: face(0, block(6), c("blockHolds")), upgraded: face(0, block(10), c("blockHolds")) },
  // The fixer's F7: the least pusher goes back out at half its nerve, not Cornered and no burst (d2 388). Better, it is out
  // for this door and back in at a whisper. 2026-12-22: its push goes up as bars for what stays in, so it is worth the
  // most on a cage that would burst; it was taken once in 110 offers.
  not_you: { name: "Not You", ...route, role: "maker", aimed: false, rarity: "uncommon", base: face(0, c("releaseOne"), c("bars", 4), c("barsByOut", 1)), upgraded: face(0, c("releaseNear", 1), c("bars", 4), c("barsByOut", 1)) },
  // The fixer's F2: a converter, half his Block into bars (all of it at its better face), the Block spent (cx U38; LN141).
  carry_set: { name: "Barricade", ...route, role: "converter", aimed: false, rarity: "uncommon", base: face(1, c("bars", 7), c("blockToBars", 50)), upgraded: face(1, c("bars", 7), c("blockToBars", 100)) },
  // 2026-12-22 (the cards round): two big things in one cage are easier than one. It took every bar down for one thing's
  // Fright, which nobody played: the bars were holding. Its own 6 bars are for the cage with one thing in it or none, where
  // nobody fights: the strongest test player took it once in 87 offers without them. As asked, 2026-12-24: each loses the
  // smaller push, and none of it is Block.
  cage_match: { name: "Cage Match", ...route, role: "converter", aimed: false, rarity: "rare", base: face(0, c("bars", 6), c("brawl")), upgraded: face(0, c("bars", 9), c("brawl")) },
  // As asked, 2026-12-24, in these words: nobody is shut in yet, and next turn one door shuts on all of them.
  foot_in_the_door: { name: "Foot in the Door", ...route, role: "maker", aimed: false, rarity: "common", base: face(0, c("ajar")), upgraded: face(0, c("ajar"), c("barsNextByHeads", 4)) },
  // Every bars card puts up half again, twice as many at its better face (d1 208; takes Rebar d1 426 and Paper Walls cx 309); the fixer's F2 floor after it.
  deluxe_cage: { name: "Deluxe Cage", ...route, role: "multiplier", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(0, c("barsUp", 50), c("bars", 4)), upgraded: face(0, c("barsUp", 100), c("bars", 4)) },
} as const satisfies Record<string, Kind>;
