// The Build: bars kept past a door, then spent (A3 r1 synthesis 5.8; LN256; the run's results/A3/r1/p1/contract.md):
// P-build's cards, at the shape content/pool/skeleton.ts names, with the synthesis's draft numbers as its fixer amended
// them (results/A3/r1/p0/fixer.md: F2's floors and Carry the Set, F5's count, F7's Not You). Every number is a draft
// number, set high so tuning comes down from strong. The family's words are mechanics/cage/ops/build.ts.
//
// The count is "your bars". Every door takes every bar (promise 5), so the count's height comes from the keepers the
// player arranges (F5): Scaffolding keeps the bars for the fight, Measure Twice for the turn, and Not You and Brace
// Yourself keep a short cage's door from taking them all in a burst. Double Up and Deluxe Cage multiply them; Behind the
// Bars and Rattle the Bars read them; Carry the Set spends one coin for another. Check the Locks reads the doors shut, and Cage Match
// makes the push in the cage fight itself.
//
// The probe's five (Double Up, Rattle the Bars, Behind the Bars, Check the Locks, Scaffolding) keep their keys and their
// place in the pack's order (cards.ts `PROBE_ORDER`); the pool's seven follow them.

import type { Kind } from "../kind.ts";
import { block, c, face } from "../kind.ts";

const route = { group: "build", route: "build" } as const;

// 2026-12-22: with one common of eleven, a run was offered 3.4 cards of Bars by its second boss and 6.0 of the Show; Behind the
// Bars, Rattle the Bars and Carry the Set are common, and Steel Bars (pool/plain.ts) is counted with them.
export const BUILD_KINDS = {
  // T5 r5 triage F4: its better face was its base, so Ruth's page sold nothing. A3 r1 (synthesis 5.8, d1 201): a floor of
  // bars before it doubles at both faces, so drawn with no bars up it is not a blank (promise 17).
  double_up: { name: "Double Up", ...route, role: "multiplier", aimed: false, rarity: "uncommon", base: face(0, c("bars", 3), c("double")), upgraded: face(0, c("bars", 6), c("double")) },
  // 2026-12-22 (the coordinator: a kind needs one card that turns what it stacked into the end of a fight): it took down
  // half the bars for as much Fright, and what it ran in met half a door. The bars stay, and it is as loud as they are
  // many: its price is the panic of what is in the cage already. Its own bars are its floor. Loud 1 for every bar was worth 20
  // health to the first deck against the Grey Man, where Found You! is worth 11 and this is worth 9: past 10 bars it asks for
  // the kind.
  rattle: { name: "Rattle the Bars", ...route, role: "reader", aimed: false, rarity: "common", base: face(0, c("bars", 4), c("loudByBarsPast", 1)), upgraded: face(0, c("bars", 4), c("loudByBars", 1)) },
  // 2026-12-22: it gave Block for the bars up. Every other kind has a card at common or uncommon that frightens one thing by
  // what the kind stacks (The Unboxing, Stage Dive, Boo!, Lean In Hard, Bargain Bin) and Bars had none: 45 bars stood at the
  // second boss and frightened nobody. The bars stay up.
  behind: { name: "Behind the Bars", ...route, role: "reader", aimed: true, rarity: "common", base: face(1, c("scare", 4), c("scareByBars", 10)), upgraded: face(1, c("scare", 4), c("scareByBars", 0)) },
  // 2026-12-22 (the cards round): two small doors beat one big one. It read the bars, which every door takes, so it drew
  // one card and no more. Its bars are for its own cards, so nothing doubles them. The
  // coordinator, 2026-12-22, of its better face, in these words: "Put up 5 bars for each card you have drawn this turn
  // after your five." It drew 5 at two cells; it draws 3 for the same 15 bars, and pays for every other draw of the turn.
  check_locks: { name: "Check the Locks", ...route, role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("drawByCells", 1), c("barsByDrew", 3)), upgraded: face(0, c("drawByCells", 1), c("barsByDrawn", 5)) },
  // Synthesis 5.8 (d2 384): rare to uncommon, the Build's keeper for the fight. Its copies stack (B5) in ops/build.ts.
  scaffolding: { name: "Scaffolding", ...route, role: "maker", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(0, c("scaffold"), c("bars", 4)), upgraded: face(0, c("scaffold"), c("scaffoldMore", 4), c("bars", 4)) },
  // The keeper for a turn (d2 379; takes d1 Spare Parts 205); its better face keeps half of what the door did need too.
  measure: { name: "Measure Twice", ...route, role: "maker", aimed: false, rarity: "common", base: face(0, c("bars", 5), c("spareTurn")), upgraded: face(0, c("bars", 5), c("spareHalf", 50)) },
  // A held door this turn at a bar's price of 1 (d2 387; takes d1 Lean on It's re-face 197), or 1 for every two.
  brace: { name: "Brace Yourself", ...route, role: "maker", aimed: false, rarity: "uncommon", base: face(0, block(6), c("cheapHold", 1)), upgraded: face(0, block(6), c("halfHold", 2)) },
  // The fixer's F7: the least pusher goes back out at half its nerve, not Cornered and no burst (d2 388). Better, it is out
  // for this door and back in at a whisper. 2026-12-22: its push goes up as bars for what stays in, so it is worth the
  // most on a cage that would burst; it was taken once in 110 offers.
  not_you: { name: "Not You", ...route, role: "maker", aimed: false, rarity: "uncommon", base: face(0, c("releaseOne"), c("bars", 4), c("barsByOut", 1)), upgraded: face(0, c("releaseNear", 1), c("bars", 4), c("barsByOut", 1)) },
  // The fixer's F2: a converter, half his Block into bars (all of it at its better face), the Block spent (cx U38; LN141).
  carry_set: { name: "Carry the Set", ...route, role: "converter", aimed: false, rarity: "common", base: face(1, c("bars", 7), c("blockToBars", 50)), upgraded: face(1, c("bars", 7), c("blockToBars", 100)) },
  // 2026-12-22 (the cards round): two big things in one cage are easier than one. It took every bar down for one thing's
  // Fright, which nobody played: the bars were holding. Its own 6 bars are for the cage with one thing in it or none, where
  // nobody fights: the strongest test player took it once in 87 offers without them.
  cage_match: { name: "Cage Match", ...route, role: "converter", aimed: false, rarity: "rare", base: face(0, c("bars", 6), c("brawl")), upgraded: face(0, c("bars", 6), c("brawlOn")) },
  // Every bars card puts up half again, twice as many at its better face (d1 208; takes Rebar d1 426 and Paper Walls cx 309); the fixer's F2 floor after it.
  deluxe_cage: { name: "Deluxe Cage", ...route, role: "multiplier", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(0, c("barsUp", 50), c("bars", 4)), upgraded: face(0, c("barsUp", 100), c("bars", 4)) },
} as const satisfies Record<string, Kind>;
