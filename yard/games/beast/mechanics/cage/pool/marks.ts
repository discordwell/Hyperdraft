// The marks made, read and answered, the cage's own doors, holds, prizes and the days, and the variety card (synthesis
// 5.2, 5.3, 5.11): P-marks's cards (A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-3-p-marks.md), each at the
// shape content/pool/skeleton.ts names, with the synthesis's numbers (results/A3/r1/p0/synthesis.md, as its fixer
// amended them), every one a draft number. The probe's kinds keep their comments; cards.ts joins this file's kinds into
// the pack's in the probe's order, then the pool's.
//
// Their words are the marks family's (ops/marks.ts) but two: Final Round's `holdNow` is the Build's (ops/build.ts,
// P-build) and Trick or Treat's `creepLoose` the Dread's (ops/dread.ts, P-dread). The statuses' notes name the answers
// here from their words (content/statuses.ts `ANSWERS`), so There, There, Lose Count and Cut to Black come before each
// other in the order the notes read them.

import type { Kind } from "../kind.ts";
import { block, c, face, hits, up } from "../kind.ts";

export const MARKS_KINDS = {
  // 13.5, G2: the module picks the thing; `canPlay` refuses it while none fits. 2026-12-22: quiet, so what runs in has no
  // panic on it: Loud lands after a card's act, on the cage too.
  last_one: { name: "Last One In", group: "cage", aimed: false, rarity: "uncommon", base: face(0, c("runNow")), upgraded: face(0, c("runNow", 2)) },
  // A3 r1 (ask T7-name-five): no name past four words.
  // 2026-12-22: the better face throws the big hit back.
  prize: { name: "Prize Nobody Asked For", group: "cage", aimed: true, usedUp: true, rarity: "common", base: face(1, c("prize")), upgraded: face(1, c("prizeBack")) },
  house: { name: "You Won a House!", group: "cage", aimed: false, usedUp: true, rarity: "rare", base: face(4, c("prizeAll")), upgraded: face(4, c("prizeAllBack")) },
  // A3 r2 (judge-sameness 1.1): Final Round's door contained it (the same door, held too, and quieter). It now shuts the
  // door and frightens what is still loose, so the new cage can fill again in the same turn: a second door for Turnstile
  // and an open dare, which neither Final Round nor Packed House gives.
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
  musical_chairs: { name: "Musical Chairs", group: "marks", aimed: false, rarity: "uncommon", base: face(0, c("jitterLoose", 3), c("draw", 1)), upgraded: face(0, c("jitterLoose", up(3)), c("draw", 1)) },
  // Codex draft U37 (Fan Meet, draft-1 106): Starstruck's spender, a floor and 6 for each Starstruck, then it is off.
  // 2026-12-22: its better face reads the whole room's.
  short_circuit: { name: "Short Circuit", group: "marks", aimed: true, rarity: "uncommon", base: face(2, c("scare", 5), c("scareByStar", 6), c("unstar")), upgraded: face(2, c("scare", 5), c("scareByStars", 6), c("unstarLoose")) },
  // Draft-1 158: Starstruck on the room; used up, so the Giveaway counts it.
  free_samples: { name: "Free Samples", group: "marks", aimed: false, usedUp: true, rarity: "common", base: face(0, c("starLoose")), upgraded: face(0, c("starLoose"), c("blockByLoose", 3)) },
  // 2026-12-22 (the owner: "another that's dependent on how many times you drew a card this turn"): the finish on one
  // thing, each hit of a card that hits more than once counted.
  got_you: { name: "Got You Again", group: "marks", aimed: true, rarity: "common", base: face(1, c("scare", 4), c("scareByAims", 4)), upgraded: face(1, c("scare", 4), c("scareByAims", 6)) },
  // Draft-2 175 (TT uncorner): Cornered's answer, its stacks and its escapes gone.
  there_there: { name: "There, There", group: "marks", aimed: true, rarity: "common", base: face(0, c("uncorner"), c("scare", 3)), upgraded: face(0, c("uncorner"), c("scare", up(3))) },
  // Draft-1 96: the answer to what has grown, a boss's count and Cornered, taken off whole (2026-12-22).
  lose_count: { name: "Lose Count", group: "marks", aimed: true, usedUp: true, rarity: "common", base: face(0, c("uncount"), c("scare", 4)), upgraded: face(0, c("uncount"), c("scare", 4), c("scareByLost", 3)) },
  // Codex draft R19; the fixer's F9: it leads with its answer, so it opens as no Frighten card does.
  cut_to_black: { name: "Cut to Black", group: "marks", aimed: true, usedUp: true, rarity: "rare", base: face(1, c("unbonus"), c("scare", 8), c("star")), upgraded: face(1, c("unbonus"), c("scare", 11), c("star")) },
  // ---- the cage's own (synthesis 5.3) ----
  // 2026-12-22 (the cards round): it counts everyone he ever caught, small in Act 1 and a wall in Act 3. It read only the
  // cells A Hundred Days shut, one card's.
  tally_marks: { name: "Tally Marks", group: "cage", aimed: false, rarity: "uncommon", base: face(0, c("bars", 5), c("barsByCaught", 5)), upgraded: face(0, c("bars", 5), c("barsByCaught", 3)) },
  // Draft-2 392 (synthesis 9.12): a held door in the middle of a turn; P-build builds `holdNow` and its refusal.
  // A3 r2 (content.fire-census on the game's drafter: no player played it in a whole run): its door in the middle of the
  // turn now refills the hand, so a new cage can fill and shut again the same turn (a second door for the prize money's
  // square, a dare, Turnstile), which the turn's own door alone never gives.
  final_round: { name: "Final Round", group: "cage", aimed: false, rarity: "rare", base: face(1, c("holdNow"), c("draw", 2)), upgraded: face(1, c("holdNow", 1), c("draw", 2)) },
  // ---- variety (synthesis 5.11; L28: something pays for variety) ----
  // Draft-2 438: two marks on the room, for the readers of variety; P-dread builds `creepLoose`.
  trick_or_treat: { name: "Trick or Treat", group: "variety", aimed: false, rarity: "rare", base: face(2, c("spookLoose"), c("creepLoose", 2)), upgraded: face(2, c("spookLoose"), c("creepLoose", up(2))) },
} as const satisfies Record<string, Kind>;
