// The marks made, read and answered, the cage's own doors, holds, prizes and the days, and the variety card (synthesis
// 5.2, 5.3, 5.11): P-marks's cards (A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-3-p-marks.md), each at the
// shape content/pool/skeleton.ts names, with the synthesis's numbers (results/A3/r1/p0/synthesis.md, as its fixer
// amended them), every one a draft number. The probe's kinds keep their comments; cards.ts joins this file's kinds into
// the pack's in the probe's order, then the pool's.
//
// Their words are the marks family's (ops/marks.ts) but these: Force It Shut's `holdNow` is the Build's (ops/build.ts,
// P-build), Trick or Treat's `creepLoose` the Dread's (ops/dread.ts, P-dread), and There, There's and Cliffhanger's the
// clean break's (ops/clean.ts, P-clean). The statuses' notes name the answers here from their words (content/statuses.ts
// `ANSWERS`), in the pack's order.

import type { Kind } from "../kind.ts";
import { block, c, face, hits, up } from "../kind.ts";

export const MARKS_KINDS = {
  // 13.5, G2: the module picks the thing; `canPlay` refuses it while none fits. 2026-12-22: quiet, so what runs in has no
  // panic on it: Loud lands after a card's act, on the cage too.
  last_one: { name: "Last One In", group: "cage", aimed: false, rarity: "uncommon", base: face(0, c("runNow")), upgraded: face(0, c("runNow", 2)) },
  // A3 r1 (ask T7-name-five): no name past four words.
  // 2026-12-22: the better face throws the big hit back.
  prize: { name: "Prize Nobody Asked For", group: "cage", aimed: true, usedUp: true, rarity: "common", base: face(1, c("prize")), upgraded: face(1, c("prizeBack")) },
  // As asked, 2026-12-24, in these words: a fight put off, one thing of it, and paid for there. It gave everybody loose a prize until then.
  house: { name: "You Won a House!", group: "cage", aimed: true, usedUp: true, rarity: "rare", base: face(4, c("moveOut")), upgraded: face(4, c("moveIn")) },
  // A3 r2 (judge-sameness 1.1): Force It Shut's door contained it (the same door, held too, and quieter). It now shuts the
  // door and frightens what is still loose, so the new cage can fill again in the same turn: a second door for Turnstile
  // and an open dare, which neither Force It Shut nor Packed House gives.
  slam: { name: "Slam the Door", group: "cage", aimed: false, rarity: "uncommon", base: face(3, c("shutNow"), c("scareLoose", 4)), upgraded: face(3, c("shutNow"), c("scareLoose", 4), c("scareByShut", 2)) },
  // LN7: the owner's example card, kept as built (its days are the tuning's `hundred`, cage/tuning.ts). T5 r5 triage F4:
  // its better face was its base, so Ruth's page sold nothing. 2026-12-22: it takes the worst thing out of the cage and
  // calms the rest, in place of a card drawn.
  hundred_days: { name: "A Hundred Days", group: "cage", aimed: false, usedUp: true, rarity: "rare", base: face(0, c("lockOne")), upgraded: face(0, c("lockOne"), c("calm")) },
  // ---- the marks (synthesis 5.2) ----
  // Draft-1 98: Jittery on one thing. 2026-12-22: in hits, so its own Jittery answers its next hit.
  peekaboo: { name: "Peekaboo", group: "marks", aimed: true, rarity: "uncommon", base: face(0, ...hits(3, c("scare", 1), c("jitter", 1))), upgraded: face(0, ...hits(4, c("scare", 1), c("jitter", 1))) },
  // Jittery's second maker, on the room (judge-buildable 5). A3 r2 (content.fire-census: no player took it; the fit's
  // lookahead found a skip better, -9.9 health an act, LN88: it held a hand's place for 2 Jittery and a Loud): quiet,
  // more Jittery, and it draws the card it took the place of, so the aimed cards it pays for come in its own turn.
  musical_chairs: { name: "Nowhere to Hide", group: "marks", aimed: false, rarity: "uncommon", base: face(0, c("jitterLoose", 3), c("draw", 1)), upgraded: face(0, c("jitterLoose", up(3)), c("draw", 1)) },
  // Codex draft U37 (Fan Meet, draft-1 106): Starstruck's spender, a floor and 6 for each Starstruck, then it is off.
  // 2026-12-22: its better face reads the whole room's.
  short_circuit: { name: "Meet and Greet", group: "marks", aimed: true, rarity: "uncommon", base: face(2, c("scare", 5), c("scareByStar", 6), c("unstar")), upgraded: face(2, c("scare", 5), c("scareByStars", 6), c("unstarLoose")) },
  // Draft-1 158: Starstruck on the room; used up, so the Giveaway counts it.
  free_samples: { name: "Free Samples", group: "marks", aimed: false, usedUp: true, rarity: "common", base: face(0, c("starLoose")), upgraded: face(0, c("starLoose"), c("blockByLoose", 3)) },
  // 2026-12-22 (the owner: "another that's dependent on how many times you drew a card this turn"): the finish on one
  // thing, each hit of a card that hits more than once counted.
  got_you: { name: "Got You Again", group: "marks", aimed: true, rarity: "common", base: face(1, c("scare", 4), c("scareByAims", 4)), upgraded: face(1, c("scare", 4), c("scareByAims", 6)) },
  // As asked, 2026-12-24, in these words: a small quiet scare that is his again as long as it ends exactly at a nerve.
  got_your_nose: { name: "Got Your Nose!", group: "marks", aimed: true, rarity: "common", base: face(0, c("scare", 5), c("backIfCalm", 0)), upgraded: face(0, c("scare", 5), c("backIfCalm", 1)) },
  // As asked, 2026-12-24, in these words: who is in the cage, changed for who should be. It takes no Fright to bring the big one in.
  switcheroo: { name: "Switcheroo", group: "cage", aimed: true, rarity: "rare", base: face(0, c("swap")), upgraded: face(0, c("swapNear", 1)) },
  // As asked, 2026-12-24: who costs too much Fright, for prize money. The Shop has less of his afterwards.
  pay_you_to_get_in: { name: "I'll Pay You to Get In", group: "cage", aimed: true, usedUp: true, rarity: "uncommon", base: face(0, c("payIn", 3)), upgraded: face(0, c("payIn", 4)) },
  // 2026-12-22: one big clean break, held for half. Cornered's answer went to Lose Count.
  // 2026-12-22: its better face halved the one it calmed, and was taken once in 200 offers: a cage brought in clean is
  // what it pays for now, every clean thing in it.
  there_there: { name: "There, There", group: "marks", aimed: false, rarity: "common", base: face(0, c("soothe")), upgraded: face(0, c("sootheRoom")) },
  // Draft-1 96: the answer to what has grown, a boss's count and Cornered, taken off whole (2026-12-22).
  lose_count: { name: "Lose Count", group: "marks", aimed: true, usedUp: true, rarity: "common", base: face(0, c("uncount"), c("scare", 4)), upgraded: face(0, c("uncount"), c("scare", 4), c("scareByLost", 3)) },
  // 2026-12-22: the cliffhanger, everything on the edge tonight and everyone in tomorrow (it was a stronger Selfie).
  cut_to_black: { name: "Cliffhanger", group: "marks", aimed: false, usedUp: true, rarity: "rare", base: face(0, c("edge")), upgraded: face(0, c("edge", 4)) },
  // ---- the cage's own (synthesis 5.3) ----
  // 2026-12-22 (the cards round): it counts everyone he ever caught, small in Act 1 and a wall in Act 3. It read only the
  // cells A Hundred Days shut, one card's.
  tally_marks: { name: "Tally Marks", group: "cage", aimed: false, rarity: "uncommon", base: face(0, c("bars", 6), c("barsByCaught", 5)), upgraded: face(0, c("bars", 6), c("barsByCaughtAgain", 5)) },
  // Draft-2 392 (synthesis 9.12): a held door in the middle of a turn; P-build builds `holdNow` and its refusal.
  // 2026-12-24: it drew 2 cards at the door's own price; it is held at half of it, and its better face at a quarter.
  final_round: { name: "Force It Shut", group: "cage", aimed: false, rarity: "rare", base: face(1, c("holdNow", 1)), upgraded: face(1, c("holdNow", 2)) },
  // ---- variety (synthesis 5.11; L28: something pays for variety) ----
  // Draft-2 438: two marks on the room, for the readers of variety; P-dread builds `creepLoose`.
  trick_or_treat: { name: "Trick or Treat", group: "variety", aimed: false, rarity: "rare", base: face(2, c("spookLoose"), c("creepLoose", 2)), upgraded: face(2, c("spookLoose", 2), c("creepLoose", 2)) },
} as const satisfies Record<string, Kind>;
