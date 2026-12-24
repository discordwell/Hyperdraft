// The Show: Hype, cashed by one aimed scare (synthesis 5.4): P-show's cards (A3 r1, 2026-12-17; the run's
// results/A3/r1/p1/author-4-p-show.md). Every card content/pool/skeleton.ts gives this file, at the shape it names
// (group, route, role, rarity, kind, each face's operations in order), with the synthesis's draft numbers
// (results/A3/r1/p0/synthesis.md, as its fixer amended them: F1 On Camera's number and Premiere Night not used up, F2 the
// readers' floors). The pool's words these cards carry (On Camera, Live Stream, Going Live, The Front Row, Superfan,
// Premiere Night) are built in ops/show.ts; the probe's (Hype, its readers, Go Viral, Megaphone, The Crowd Goes Wild) are
// P-rules' in rules.ts.
//
// Every number is a draft number, set high so tuning comes down from strong.

import type { Kind } from "../kind.ts";
import { block, c, face } from "../kind.ts";

export const SHOW_KINDS = {
  // T5 r8 (LN250, looker-rules finding 5): its draw reads Hype, so the Show's lead is its own count's. Drawing one card
  // whatever the Hype, it carried the route: the Show cleared 13 acts of 40 at fork gate's closed arm with it, 4 with a
  // Found You! in its place and 2 with no draw; drawing for every 4 Hype, 12. A3 r1: a reader (its draw reads Hype; its
  // floor is the Hype it makes).
  turn_it_up: { name: "Turn It Up", group: "show", route: "show", role: "reader", aimed: false, rarity: "common", base: face(1, c("hype", 3), c("drawByHype", 4)), upgraded: face(1, c("hype", 3), c("drawByHype", 3)) },
  // 2026-12-22 (the cards round): the card a full room opens on. At Hype 5 flat it was Go Viral's and Shout-Out's fuel and
  // no more; for each loose thing, it is played before the room runs in.
  hype_man: { name: "Hype Man", group: "show", route: "show", role: "maker", aimed: false, rarity: "common", base: face(3, c("hype", 2), c("hypeByLoose", 2)), upgraded: face(3, c("hype", 2), c("hypeByLoose", 3)) },
  // 2026-12-22 (the cards round, 2a): it pays him for the cards he did not play. Never taken in 182 offers: a card left is
  // a card thrown away. Those it pays for come back now, so a small turn is the first half of a big one. That turn cost
  // 10.5 health on Hard and the big one won back 7 of it, so the cards held back guard him too, and it is used up: one big
  // turn a fight (45 decks of real runs, the same day).
  wait_for_it: { name: "Wait For It", group: "show", route: "show", role: "maker", aimed: false, usedUp: true, rarity: "common", base: face(0, c("hypeByLeft", 2), c("blockByLeft", 3), c("leftBack")), upgraded: face(0, c("hypeByLeft", 3), c("blockByLeft", 4), c("leftBack")) },
  // A3 r1 (synthesis 5.4, d1 118, d2 190): a maker that pays now, aimed. 2026-12-22: every mark in the game feeds the Show.
  shout_out: { name: "Shout-Out", group: "show", route: "show", role: "maker", aimed: true, rarity: "common", base: face(1, c("scare", 5), c("hype", 1), c("hypeByMarks", 2)), upgraded: face(1, c("scare", 5), c("hype", 1), c("hypeByMarks", 3)) },
  // A3 r1 (synthesis 5.4, d1 119; the fixer's F1): On Camera's maker, aimed. Each copy adds one On Camera to its thing.
  // A3 r2 (content.counts-explained: On Camera showed what it does in 2 fights of 49, its one move Hype and no reader in
  // a deck of its makers): it reads a count too, so the On Camera an earlier Thumbnail Face put on lands in the next.
  // A3 r2 referee (G3): reading Hype as Fright, it held The Unboxing's whole act (a floor of Fright and more for each
  // Hype). It reads Hype as Block, kept, a shape no Show card holds (Cool Down spends it), so a deck of On Camera's
  // makers still reads the Hype On Camera gives; its floor of Fright is a point more for the Fright it no longer reads.
  thumbnail: { name: "Thumbnail Face", group: "show", route: "show", role: "maker", aimed: true, rarity: "common", base: face(1, c("scare", 5), c("blockByHype", 1), c("onCamera", 1)), upgraded: face(1, c("scare", 5), c("blockByHype", 1), c("onCamera", 2)) },
  unboxing: { name: "The Unboxing", group: "show", route: "show", role: "reader", aimed: true, rarity: "uncommon", base: face(1, c("scare", 6), c("scareByHype", 3)), upgraded: face(1, c("scare", 6), c("scareByHype", 4)) },
  crowd_barrier: { name: "Crowd Barrier", group: "show", route: "show", role: "reader", aimed: false, rarity: "uncommon", base: face(1, c("bars", 6), c("barsByHype", 2)), upgraded: face(1, c("bars", 6), c("barsByHype", 3)) },
  // A3 r1 (synthesis 5.4, d2 193; the fixer's F2): a converter with a floor of Block, so drawn with no Hype it still guards.
  cool_down: { name: "Cool Down", group: "show", route: "show", role: "converter", aimed: false, rarity: "uncommon", base: face(0, block(5), c("cooldown", 3)), upgraded: face(0, block(5), c("cooldown", 4)) },
  // A3 r1 (synthesis 5.4, d1 121): a floor of Hype, then the cage's panic as Hype.
  // A3 r2 (content.fire-census on the game's drafter: no player played it in a whole run): its floor doubled, so the calm
  // it spends a card on pays in Hype with the cage near empty too.
  // On the final pool it was still the one card no player played: a calm with no Block is a weaker Duck outside a Show
  // deck with panic in its cage. It guards as Duck does, and pays the Show for the panic it calms.
  // 2026-12-22 (the cards round): its better face reads the panic half again; in bars it paid as Mosh Pit and Hold Still do.
  reaction_shot: { name: "Reaction Shot", group: "show", route: "show", role: "converter", aimed: false, rarity: "uncommon", base: face(0, block(5), c("hype", 2), c("hypeByPanic", 100)), upgraded: face(0, block(5), c("hype", 2), c("hypeByPanic", 150)) },
  // A3 r1 (synthesis 5.4, re-made per judge-bold 5; the fixer's F1): On Camera on every loose thing; its own Loud reaches them.
  like_sub: { name: "Like and Subscribe", group: "show", route: "show", role: "maker", aimed: false, rarity: "uncommon", base: face(2, c("onCameraLoose", 1)), upgraded: face(2, c("onCameraLoose", 1), c("hypeByLoose", 1)) },
  // A3 r1 (synthesis 5.4, d2 197): the bridge from the Volume, this turn's Loud as Hype. A3 r2 (judge-bold B18;
  // content.dud-census: +0.00, played on a quiet turn for 1 Hype and half a noise of 0): it stays in the hand until the
  // loud turn, as Air Horn and Wall of Sound do, and reads all the noise. Beside Superfan the Show makes its own loud
  // turns, and Going Live feeds Go Viral and Premiere Night from it (LN238: no card names that).
  // Its fire census on the game's drafter (A3 r2): still never played, held in the hand for a noise a deck may not make;
  // it draws the card it holds the place of, so it never costs the hand a card (LN88).
  // The cards round, 2026-12-22: its better face read one and a half times the noise, and two of them under the better
  // Superfan and Hype Man made 127 Hype in a turn (81 now): each is as loud as what it gives, and the next reads that.
  going_live: { name: "Going Live", group: "show", route: "show", role: "reader", aimed: false, pocket: true, rarity: "uncommon", base: face(0, c("hype", 1), c("hypeByNoise", 100), c("draw", 1)), upgraded: face(0, c("hype", 1), c("hypeByNoise", 100), c("draw", 2)) },
  // A3 r1 (synthesis 5.4, d1 122 re-made per judge-bold 5; the fixer's F1 and F2): a power, Hype each turn for each loose
  // thing (On Camera on it, until 2026-12-24), with a floor of Hype.
  // The owner's words, his example of how much a better face should add (LN734, 2026-12-21): "Something like Live Stream
  // that gives +1 hype--yeah, giving +2 hype would be a bit powerful". So its better face is one step of its engine: 1 Hype
  // each turn whatever is loose (2026-12-22).
  live_stream: { name: "Live Stream", group: "show", route: "show", role: "reader", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(1, c("stream", 1), c("hype", 2)), upgraded: face(1, c("hype", 2), c("hypeTurn", 1), c("stream", 1)) },
  // A3 r1 (synthesis 3, B1): not used up; it doubles Hype every time it comes round.
  go_viral: { name: "Go Viral", group: "show", route: "show", role: "multiplier", aimed: false, rarity: "rare", base: face(4, c("doubleHype")), upgraded: face(4, c("hype", 2), c("doubleHype")) },
  // A3 r1 (synthesis 5.4, d2 200): Hype now, and 2 Hype for each thing a door shuts on.
  crowd_wild: { name: "The Crowd Goes Wild", group: "show", route: "show", role: "maker", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(1, c("wild", 2), c("hype", 2)), upgraded: face(1, c("wild", 3), c("hype", 2)) },
  // A3 r1 (synthesis 5.4, d2 201; the fixer's F2): a floor of Fright on every loose thing before the spend.
  big_reveal: { name: "The Big Reveal", group: "show", route: "show", role: "converter", aimed: false, rarity: "rare", base: face(0, c("scareLoose", 4), c("reveal", 3)), upgraded: face(0, c("scareLoose", 4), c("reveal", 4)) },
  // A3 r1 (synthesis 3, B4; d2 202): copies stack (P-rules' rule), and it draws a card.
  megaphone: { name: "Megaphone", group: "show", route: "show", role: "multiplier", aimed: false, rarity: "rare", base: face(1, c("megaphone"), c("draw", 1)), upgraded: face(1, c("megaphone"), c("draw", 1), c("hype", 3)) },
  // 2026-12-22 (the cards round; B10 before it): the Show that guards itself without spending its count, as much Block as
  // each Hype he gains. At each turn's start it spent all his Hype into Block, and the Show's cash-ins met none.
  front_row: { name: "The Front Row", group: "show", route: "show", role: "converter", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(2, c("hypeBlock")), upgraded: face(2, c("hypeBlock", 1)) },
  // A3 r1 (synthesis 5.4, d2 204; the fixer's F2 and F4): each card that gives Hype is louder by what it gives; its
  // floor is Hype. 2026-12-22: its better face raises the Hype each card gives, and so its Loud too.
  superfan: { name: "Superfan", group: "show", route: "show", role: "reader", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(2, c("hypeLoud", 1), c("hype", 2)), upgraded: face(2, c("hypeMore", 1), c("hypeLoud", 1), c("hype", 2)) },
  // A3 r1 (synthesis 5.4, d1 131; the fixer's F1: not used up, the Hype it spends is its limit): all the Hype on one thing.
  premiere: { name: "Premiere Night", group: "show", route: "show", role: "converter", aimed: true, rarity: "rare", base: face(3, c("premiere", 6)), upgraded: face(3, c("premiere", 8)) },
} as const satisfies Record<string, Kind>;
