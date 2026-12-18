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
import { block, c, face, up } from "../kind.ts";

export const SHOW_KINDS = {
  // T5 r8 (LN250, looker-rules finding 5): its draw reads Hype, so the Show's lead is its own count's. Drawing one card
  // whatever the Hype, it carried the route: the Show cleared 13 acts of 40 at fork gate's closed arm with it, 4 with a
  // Found You! in its place and 2 with no draw; drawing for every 4 Hype, 12. A3 r1: a reader (its draw reads Hype; its
  // floor is the Hype it makes).
  turn_it_up: { name: "Turn It Up", group: "show", route: "show", role: "reader", aimed: false, rarity: "common", base: face(1, c("hype", 3), c("drawByHype", 4)), upgraded: face(1, c("hype", up(3)), c("drawByHype", 4)) },
  hype_man: { name: "Hype Man", group: "show", route: "show", role: "maker", aimed: false, rarity: "common", base: face(3, c("hype", 5)), upgraded: face(3, c("hype", up(5))) },
  // A3 r1 (synthesis 5.4, d1 117): Hype 3 and Block 5, quiet, so the maker that guards is worth its place.
  wait_for_it: { name: "Wait For It", group: "show", route: "show", role: "maker", aimed: false, rarity: "common", base: face(0, c("hype", 3), block(5)), upgraded: face(0, c("hype", 5), block(5)) },
  // A3 r1 (synthesis 5.4, d1 118, d2 190): a maker that pays now, aimed.
  shout_out: { name: "Shout-Out", group: "show", route: "show", role: "maker", aimed: true, rarity: "common", base: face(1, c("scare", 5), c("hype", 2)), upgraded: face(1, c("scare", 8), c("hype", 2)) },
  // A3 r1 (synthesis 5.4, d1 119; the fixer's F1): On Camera's maker, aimed. Each copy adds one On Camera to its thing.
  thumbnail: { name: "Thumbnail Face", group: "show", route: "show", role: "maker", aimed: true, rarity: "common", base: face(1, c("scare", 6), c("onCamera", 1)), upgraded: face(1, c("scare", 9), c("onCamera", 1)) },
  unboxing: { name: "The Unboxing", group: "show", route: "show", role: "reader", aimed: true, rarity: "uncommon", base: face(1, c("scare", 6), c("scareByHype", 3)), upgraded: face(1, c("scare", up(6)), c("scareByHype", 3)) },
  crowd_barrier: { name: "Crowd Barrier", group: "show", route: "show", role: "reader", aimed: false, rarity: "uncommon", base: face(1, c("bars", 6), c("barsByHype", 2)), upgraded: face(1, c("bars", up(6)), c("barsByHype", 2)) },
  // A3 r1 (synthesis 5.4, d2 193; the fixer's F2): a converter with a floor of Block, so drawn with no Hype it still guards.
  cool_down: { name: "Cool Down", group: "show", route: "show", role: "converter", aimed: false, rarity: "uncommon", base: face(0, block(5), c("cooldown", 3)), upgraded: face(0, block(8), c("cooldown", 3)) },
  // A3 r1 (synthesis 5.4, d1 121): a floor of Hype, then the cage's panic as Hype.
  reaction_shot: { name: "Reaction Shot", group: "show", route: "show", role: "converter", aimed: false, rarity: "uncommon", base: face(0, c("hype", 2), c("hypeByPanic")), upgraded: face(0, c("hype", 4), c("hypeByPanic")) },
  // A3 r1 (synthesis 5.4, re-made per judge-bold 5; the fixer's F1): On Camera on every loose thing; its own Loud reaches them.
  like_sub: { name: "Like and Subscribe", group: "show", route: "show", role: "maker", aimed: false, rarity: "uncommon", base: face(2, c("onCameraLoose", 1)), upgraded: face(1, c("onCameraLoose", 1), c("hype", 2)) },
  // A3 r1 (synthesis 5.4, d2 197): the bridge from the Volume, half the big noise this turn as Hype.
  going_live: { name: "Going Live", group: "show", route: "show", role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("hype", 1), c("hypeByNoise", 50)), upgraded: face(0, c("hype", 2), c("hypeByNoise", 50)) },
  // A3 r1 (synthesis 5.4, d1 122 re-made per judge-bold 5; the fixer's F1 and F2): a power, Hype each turn for each On
  // Camera on a loose thing, with a floor of Hype.
  live_stream: { name: "Live Stream", group: "show", route: "show", role: "reader", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(1, c("stream", 1), c("hype", 2)), upgraded: face(0, c("stream", 1), c("hype", 3)) },
  // A3 r1 (synthesis 3, B1): not used up; it doubles Hype every time it comes round.
  go_viral: { name: "Go Viral", group: "show", route: "show", role: "multiplier", aimed: false, rarity: "rare", base: face(4, c("doubleHype")), upgraded: face(3, c("hype", 2), c("doubleHype")) },
  // A3 r1 (synthesis 5.4, d2 200): Hype now, and 2 Hype for each thing a door shuts on.
  crowd_wild: { name: "The Crowd Goes Wild", group: "show", route: "show", role: "maker", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(1, c("hype", 2), c("wild", 2)), upgraded: face(0, c("hype", 3), c("wild", 2)) },
  // A3 r1 (synthesis 5.4, d2 201; the fixer's F2): a floor of Fright on every loose thing before the spend.
  big_reveal: { name: "The Big Reveal", group: "show", route: "show", role: "converter", aimed: false, rarity: "rare", base: face(0, c("scareLoose", 4), c("reveal", 3)), upgraded: face(0, c("scareLoose", 6), c("reveal", 3)) },
  // A3 r1 (synthesis 3, B4; d2 202): copies stack (P-rules' rule), and it draws a card.
  megaphone: { name: "Megaphone", group: "show", route: "show", role: "multiplier", aimed: false, rarity: "rare", base: face(1, c("megaphone"), c("draw", 1)), upgraded: face(0, c("megaphone"), c("draw", 1), c("hype", 3)) },
  // A3 r1 (synthesis 3, B10; d2 203; the fixer's F4): at each turn's start, Block of all the Hype, which is spent; a
  // second copy doubles the Block and spends the Hype once.
  front_row: { name: "The Front Row", group: "show", route: "show", role: "converter", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(2, c("hypeBlock", 1)), upgraded: face(1, c("hype", 2), c("hypeBlock", 1)) },
  // A3 r1 (synthesis 5.4, d2 204; the fixer's F2 and F4): each card that gives Hype is louder by what it gives; its
  // floor is Hype.
  superfan: { name: "Superfan", group: "show", route: "show", role: "reader", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(2, c("hype", 2), c("hypeLoud", 1)), upgraded: face(1, c("hype", 3), c("hypeLoud", 1)) },
  // A3 r1 (synthesis 5.4, d1 131; the fixer's F1: not used up, the Hype it spends is its limit): all the Hype on one thing.
  premiere: { name: "Premiere Night", group: "show", route: "show", role: "converter", aimed: true, rarity: "rare", base: face(3, c("premiere", 6)), upgraded: face(3, c("premiere", 8)) },
} as const satisfies Record<string, Kind>;
