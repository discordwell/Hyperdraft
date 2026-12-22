// The plain finds any deck holds (synthesis 5.1): P-marks's cards (A3 r1, 2026-12-17; the run's
// results/A3/r1/p1/author-3-p-marks.md), each at the shape content/pool/skeleton.ts names, with the synthesis's numbers
// (results/A3/r1/p0/synthesis.md), every one a draft number. The probe's kinds keep their comments; cards.ts joins this
// file's kinds into the pack's in the probe's order, then the pool's. Their new words are the marks family's
// (ops/marks.ts: `findAll`, `weld`, `hushNext`, `drawMore`) and the turn's (ops/turn.ts).

import type { Kind } from "../kind.ts";
import { block, c, face, hits, scry, topdeck, up } from "../kind.ts";

export const PLAIN_KINDS = {
  // 2026-12-22 (the cards round, 2a): the longer it hid, the bigger the scare, so it is a late card where Jump Scare is an
  // opening one.
  found_you: { name: "Found You!", group: "plain", aimed: true, rarity: "common", base: face(2, c("scare", 6), c("scareByTurns", 4), c("findAll")), upgraded: face(2, c("scare", 6), c("scareByTurns", 7), c("findAll")) },
  // A3 r1 (draft-1 89): a big maker that splashes the room. 2026-12-22: its better face pays for playing it first.
  jump_scare: { name: "Jump Scare", group: "plain", aimed: true, rarity: "common", base: face(3, c("scare", 10), c("scareLoose", 2)), upgraded: face(3, c("scare", 10), c("scareFirst", 8), c("scareLoose", 2)) },
  // 2026-12-22 (the cards round, 2a): bars that come twice, and nothing cuts them until they have come.
  steel_bars: { name: "Steel Bars", group: "build", route: "build", role: "maker", aimed: false, rarity: "common", base: face(0, c("bars", 6), c("barsNext", 6), c("weld", 1)), upgraded: face(0, c("bars", 6), c("barsNext", 6), c("barsAfter", 6), c("weld", 2)) },
  // T5 r9 (looker-rules finding 7; LN253, LN141): a quiet Block card costs only its place, so its number is its price: at
  // 9 Block and no more it led Jump Scare in the bare starter, and at 8 it read level. 2026-12-22 (the cards round, 2a):
  // a point lower, and the Block he has left stays. Its better face grew what stayed by half, which the things had mostly
  // taken; it grows what he has as it is played, its own 7 with the rest.
  take_cover: { name: "Take Cover", group: "plain", aimed: false, rarity: "common", base: face(0, block(7), c("keepBlock", 0)), upgraded: face(0, block(7), c("growBlock", 50), c("keepBlock", 0)) },
  // 2026-12-22 (the cards round, 2a): a bad hand traded in. The card itself is the one more it draws, so the hand never grows.
  read_rules: { name: "Read Me the Rules", group: "plain", aimed: false, rarity: "common", base: face(0, c("trade", 2), c("drawTraded", 1)), upgraded: face(0, c("trade", 0), c("drawTraded", 1)) },
  // 2026-12-22 (the cards round, 2a): it counts the cards a turn drew, where it drew them.
  previously_on: { name: "Previously On", group: "plain", aimed: true, rarity: "uncommon", base: face(0, c("scare", 4), c("scareByDrawn", 3)), upgraded: face(0, c("scare", 4), c("scareByDrawn", 5)) },
  // 2026-12-22: its better face is the noise a full cage can stand.
  lights_out: { name: "Lights Out", group: "volume", route: "volume", role: "maker", aimed: false, rarity: "common", base: face(5), upgraded: face(7, c("softNoise")) },
  // 2026-12-22 (the cards round, 2a): the last card of a long turn. Taken 5 times in 198 offers; its better face counts a
  // turn of quiet cards twice.
  lean_on_it: { name: "Lean on It", group: "plain", aimed: false, rarity: "common", base: face(0, c("blockByPlays", 1), c("barsByPlays", 1)), upgraded: face(0, c("blockByPlays", 1), c("barsByPlays", 1), c("quietTwice")) },
  // 2026-12-21 (LN743; the balance paper's 6): Duck's calm halved, a found calm is what a big overshoot is built on, and
  // pays by the panic it takes off, here in the card's own coin. Its upgrade was two bars more; now it is the rate too
  // (LN735, LN740).
  hold_still: { name: "Hold Still", group: "plain", aimed: false, rarity: "common", base: face(0, c("calm"), c("bars", 4), c("barsByCalm", 50)), upgraded: face(0, c("calm"), c("bars", up(4)), c("barsByCalm", 75)) },
  // 2026-12-22: its better face makes it Starstruck first and reads every one on it, so a thing's second Selfie is not its
  // first.
  selfie: { name: "Selfie", group: "plain", aimed: true, rarity: "common", base: face(0, c("scare", 4), c("star")), upgraded: face(0, c("star"), c("scare", 4), c("scareByStar", 4)) },
  // A3 r1 (draft-2 171): its better face frightens 3 first, so the Fright it doubles is never none.
  double_take: { name: "Double Take", group: "plain", aimed: true, rarity: "uncommon", base: face(1, c("doubleFright")), upgraded: face(1, c("scare", 3), c("doubleFright")) },
  creepy_mask: { name: "Creepy Mask", group: "plain", aimed: true, rarity: "common", base: face(1, c("scare", 4), c("spook")), upgraded: face(1, c("scare", 4), c("spook", 2)) },
  // A3 r1 (draft-1 102; ask T7-name-five: no name past four words): a floor of 3, then 6 for each kind of mark on it.
  never_seen: { name: "Never Seen This Before", group: "plain", aimed: true, rarity: "uncommon", base: face(1, c("scare", 3), c("scareByStatuses", 6)), upgraded: face(1, c("scare", 3), c("scareByStatuses", 9)) },
  // ---- A3 r1's new plain finds (synthesis 5.1) ----
  // 2026-12-22 (the cards round, 2a): a card saved for its moment.
  cardboard_box: { name: "Cardboard Box", group: "plain", aimed: false, rarity: "common", base: face(0, c("bars", 4), c("box", 1)), upgraded: face(0, c("bars", 4), c("box", 2)) },
  // 2026-12-22 (the owner: "one multi-hit guy"): each hit is a card aimed at its thing.
  over_shoulder: { name: "Over Your Shoulder", group: "plain", aimed: true, rarity: "common", base: face(1, ...hits(2, c("scare", 4))), upgraded: face(1, ...hits(3, c("scare", 4))) },
  // Draft-2 154 (Behind the Scenes, draft-1 104): a look at the top of the draw pile, then a card.
  sneak_peek: { name: "Sneak Peek", group: "plain", aimed: false, rarity: "uncommon", base: face(0, scry(3), c("draw", 1)), upgraded: face(0, scry(up(3)), c("draw", 1)) },
  // Draft-1 99: a calm, and the next card this turn lands quiet, so a loud card can follow a run-in without panic.
  // A3 r2 (content.fire-census: no player took it; the fit's lookahead found a skip better, -10.0 health an act, LN88):
  // it draws the card it took the place of, so the hush has a card to land on in the same hand.
  // 2026-12-21 (LN743): and one more for every 8 panic it takes off, more cards for the hush. The leaf prices a card at 5
  // bars (value.ts), so 8 is under a bar a point even if a card is worth half as much again in a game with no energy.
  // 2026-12-22 (the cards round): its better face hushes one card more, where it gave Block, Reaction Shot's and Duck's.
  quiet_set: { name: "Quiet on Set!", group: "plain", aimed: false, rarity: "uncommon", base: face(0, c("calm"), c("hushNext", 1), c("draw", 1), c("drawByCalm", 8)), upgraded: face(0, c("calm"), c("hushNext", 2), c("draw", 1), c("drawByCalm", 8)) },
  // Draft-1 109 (Counting Gloves, draft-1 443; Sixth Sense, draft-2 545): a card more every turn for the rest of the fight.
  night_shift: { name: "Night Shift", group: "plain", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(0, c("drawMore", 1)), upgraded: face(0, c("drawMore", 1), c("draw", 1)) },
} as const satisfies Record<string, Kind>;
