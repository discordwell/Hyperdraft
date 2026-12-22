// The Giveaway: cards used up this fight (synthesis 5.9): P-giveaway's cards (A3 r1's contract, 2026-12-17; the run's
// results/A3/r1/p1/contract.md). Each card is at the shape content/pool/skeleton.ts names (group, route, role, rarity,
// kind, each face's operations in order), with the synthesis's draft numbers (results/A3/r1/p0/synthesis.md 5.9, as
// its fixer amended them: Biggest Giveaway Ever's floor, F2). Every number is a draft number, set high to tune down.
//
// A give-away is core's `exhaustFromHand` (`giveAway`): up to n cards of the hand used up for the fight. The readers
// read the cards used up this fight, played or given (ops/giveaway.ts), so a give-away ahead of a reader on one card
// counts for it: Bargain Bin gives one away and then reads it. The route's makers are its give-aways (Give It Away,
// Clear the Shelves, Bargain Bin's own) and its used-up cards (Gift Card); its readers each have a floor at no count
// (Bargain Bin's scare, Bars on the House's bars, Biggest Giveaway Ever's spread, Bury the Tape's draw); Empty the
// Warehouse makes its count from the hand it uses up, so the hand is its floor (the fixer's F2).

import type { Kind } from "../kind.ts";
import { block, c, face, giveAway, topdeck } from "../kind.ts";

export const GIVEAWAY_KINDS = {
  // A give-away that keeps the hand's size: one card used up, two drawn, one put back for the next hand.
  give_away: { name: "Give It Away", group: "giveaway", route: "giveaway", role: "maker", aimed: false, rarity: "common", base: face(0, giveAway(1), c("draw", 2), topdeck(1)), upgraded: face(0, giveAway(2), c("draw", 2), topdeck(1)) },
  // Aimed, and it feeds itself: its own give-away is counted before its reader reads.
  bargain_bin: { name: "Bargain Bin", group: "giveaway", route: "giveaway", role: "reader", aimed: true, rarity: "common", base: face(1, giveAway(1), c("scare", 4), c("scareByUsed", 4)), upgraded: face(1, giveAway(1), c("scare", 4), c("scareByUsed", 6)) },
  // Used up, so it is a maker with no give-away: it leads with its draw (judge-true-text). 2026-12-22 (the cards round): its
  // better face reads the count it makes, the guard Bars on the House is in bars.
  gift_card: { name: "Gift Card", group: "giveaway", route: "giveaway", role: "maker", aimed: false, usedUp: true, rarity: "common", base: face(0, c("draw", 1), block(6)), upgraded: face(0, c("draw", 1), block(6), c("blockByUsed", 2)) },
  // 2026-12-22: this and Bars on the House are common (a run was offered 3.1 cards of the Giveaway by its second boss), and Free
  // Samples and the two prizes, used up as they are played, are counted with them (pool/marks.ts).
  clear_shelves: { name: "Clear the Shelves", group: "giveaway", route: "giveaway", role: "maker", aimed: false, rarity: "common", base: face(0, giveAway(2), block(8)), upgraded: face(0, giveAway(3), block(8)) },
  bars_house: { name: "Bars on the House", group: "giveaway", route: "giveaway", role: "reader", aimed: false, rarity: "common", base: face(0, c("bars", 6), c("barsByUsed", 3)), upgraded: face(0, c("bars", 6), c("barsByUsed", 5)) },
  // Used up once a fight (the fixer's F1): a returning copy would give the deck away by its third cycle.
  warehouse: { name: "Empty the Warehouse", group: "giveaway", route: "giveaway", role: "converter", aimed: false, usedUp: true, rarity: "rare", base: face(3, c("giveAll"), c("scareLooseByUsed", 5)), upgraded: face(3, c("giveAll"), c("scareLooseByUsed", 6)) },
  // A power (used up, down for the fight; copies add, F4), with its floor (F2). A3 r1 (P-giveaway): its rule leads its
  // face, as a power's does (words.ts), so its words open with a sentence of their own: led by its floor, it opened
  // "Frighten every loose thing #." as Bump in the Night, Hello, Everybody! and four more cards that stay (page.look-alike).
  // 2026-12-22: rare to uncommon, so the Giveaway starts on more than rares.
  giveaway: { name: "Biggest Giveaway Ever", group: "giveaway", route: "giveaway", role: "reader", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(0, c("giveaway", 3), c("scareLoose", 2)), upgraded: face(0, c("giveaway", 4), c("scareLoose", 2)) },
  // The bridge into the Show: cards used up into Hype, used up once a fight (F1); its draw is its floor. A3 r1
  // (P-giveaway): the synthesis's `giveAway 1, draw 3, topdeck 1, hypeByUsed 2` said itself in 43 words, over
  // `cards.words` (content.card-words), and opened as Give It Away and Bargain Bin, which stay (page.look-alike). Its Hype
  // leads, read before its own give-away, and `draw 2` leaves the same hand this turn with no card put back.
  bury_tape: { name: "Bury the Tape", group: "giveaway", route: "giveaway", role: "reader", aimed: false, usedUp: true, rarity: "rare", base: face(0, c("hypeByUsed", 2), giveAway(1), c("draw", 2)), upgraded: face(0, c("hypeByUsed", 3), giveAway(1), c("draw", 2)) },
} as const satisfies Record<string, Kind>;
