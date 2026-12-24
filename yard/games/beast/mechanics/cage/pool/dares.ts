// The dares: the risk module's cards, each used up, each opening with its bet (A3 r1 synthesis 5.10; B1.4), P-dares's
// cards at the shape content/pool/skeleton.ts gives them: the cage's `dared` first, so the cage counts the dare taken
// (Crowd Pleaser, Poker Chip), then the bet, then what the card does, its Loud last (kind.ts). Every number is the
// synthesis's draft number (the run's results/A3/r1/p0/synthesis.md 5.10), tuned down from strong, but those dated. A dare
// is a strong card with a bet, and each bridges into a route: Last to Leave into the Build, Double Dare into the Show, I
// Bet I Can into the Volume, Winner Takes All into the Dread, every dare into the Giveaway's count (synthesis 8.3).
//
// The probe's three (Last to Leave, I Bet I Can, Double Dare) keep their keys, so a seed deals as it did (cards.ts
// `PROBE_ORDER`); their faces are the pool's. Winner Takes All says P-dread's
// `creepLoose` (types.ts `POOL_WORDS`).

import type { Kind } from "../kind.ts";
import { bet, betClean, betEmpty, betTight, block, c, face, topdeck } from "../kind.ts";

export const DARE_KINDS = {
  // T5 r7 (the dud census, LN85): a bet on three lost most of its bets in rooms of one to three; the pool's dares bet on
  // two but for I Bet I Can and Winner Takes All, whose act is on the whole room, and Triple Dog Dare, the big risk.
  // 2026-12-22 (the cards round): its better face pays the bars again, standing as the next fight starts. It was half
  // again the bars.
  last_to_leave: { name: "Last to Leave", group: "dare", aimed: false, usedUp: true, rarity: "common", base: face(0, c("dared"), bet(2), c("bars", 14)), upgraded: face(0, c("dared"), bet(2), c("bars", 20)) },
  // 2026-12-22: the dare on a clean break, where it was a second Last to Leave with Block on it.
  dont_flinch: { name: "Don't Flinch", group: "dare", aimed: false, usedUp: true, rarity: "common", base: face(0, c("dared"), betClean(), block(12)), upgraded: face(0, c("dared"), betClean(), block(18)) },
  // 2026-12-24, its name, its rule and both numbers as asked: the dare on an empty hand, which its own draw makes harder.
  nothing_up: { name: "Nothing Up My Sleeve", group: "dare", aimed: false, usedUp: true, rarity: "common", base: face(0, c("dared"), betEmpty(), c("draw", 2)), upgraded: face(0, c("dared"), betEmpty(), c("draw", 3)) },
  bet_i_can: { name: "I Bet I Can", group: "dare", aimed: false, usedUp: true, rarity: "uncommon", base: face(4, c("dared"), bet(3), c("scareLoose", 5)), upgraded: face(4, c("dared"), bet(3), c("scareLoose", 8)) },
  // 2026-12-22 (the cards round): the dare on a tight door, won by putting up just enough bars. It bet on two as Last to
  // Leave does, and its better face was half again the Hype; that face now pays by the push the tight door has to hold.
  double_dare: { name: "Double Dare", group: "dare", aimed: false, usedUp: true, rarity: "common", base: face(2, c("dared"), betTight(2), c("hype", 6)), upgraded: face(2, c("dared"), betTight(2), c("hype", 9)) },
  bet_cant: { name: "Bet You Can't", group: "dare", aimed: true, usedUp: true, rarity: "uncommon", base: face(2, c("dared"), bet(2), c("scare", 14)), upgraded: face(2, c("dared"), bet(2), c("scare", 21)) },
  winner_takes: { name: "Winner Takes All", group: "dare", aimed: false, usedUp: true, rarity: "uncommon", base: face(1, c("dared"), bet(3), c("creepLoose", 3)), upgraded: face(1, c("dared"), bet(3), c("creepLoose", 5)) },
  // One bet on four heads (synthesis 4: draft-1's Triple Dare as three bets is refused by the dare's own check, a dare
  // card takes one dare), and the draw it pays for that risk now.
  triple_dog: { name: "Triple Dog Dare", group: "dare", aimed: false, usedUp: true, rarity: "rare", base: face(2, c("dared"), bet(4), c("draw", 3), topdeck(1)), upgraded: face(2, c("dared"), bet(4), c("draw", 4), topdeck(1)) },
} as const satisfies Record<string, Kind>;
