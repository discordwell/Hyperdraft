// Nan's own cards (LN538, LN541; the owner, 2026-12-19: "Shops should offer more cards in general ... the card selection
// is just the same 3 cards you'd get after a fight but you're also paying money"): her hatch's second shelf (core
// `Economy.fence.secondShelf`, content/index.ts), cards no fight, story or first choice offers (`fenceOnly`). Two of
// these four are on her shelf at a visit, drawn as a plain fight's odds draw them, so the shelf differs from visit to
// visit.
//
// Each joins two of the six routes that no card of the pool joined yet, out of the routes' own words, so there is no
// new mechanic and each card's words are the cage's (words.ts): the Dread and the Show, the Dread and the Crowd, the
// Giveaway and the Volume, the Volume and the Crowd. Each is written at the shape its skeleton entry names
// (content/pool/skeleton.ts, `fenceOnly`), its group the first route's. Every number is a draft number: the measuring
// players read no worth for them until the tuning stage fits one (A6); none is fitted here.

import type { Kind } from "../kind.ts";
import { HAND_CAP, c, face, giveAway, up } from "../kind.ts";

export const NAN_KINDS = {
  // The Dread and the Show: the room goes cold and the camera loves it.
  lights_low: { name: "Lights Down Low", group: "dread", route: "dread", role: "maker", aimed: false, fenceOnly: true, rarity: "uncommon", base: face(1, c("hype", 2), c("creepLoose", 2)), upgraded: face(1, c("hype", up(2)), c("creepLoose", up(2))) },
  // The Dread and the Crowd: a thing creeped out, and made a Special Guest, so it counts a head more once it runs in.
  knitted: { name: "Knitted for You", group: "dread", route: "dread", role: "maker", aimed: true, fenceOnly: true, rarity: "uncommon", base: face(1, c("creep", 3), c("guest", 1)), upgraded: face(1, c("guest", 1), c("creep", 3), c("creepByGuests", 2)) },
  // The Giveaway and the Volume: he uses up as many cards as he likes, draws as many, and is as loud as that (2026-12-22,
  // the cards round; it was two for two at Loud 3). The give-away's top is the hand's cap, which no hand reaches.
  jumble_sale: { name: "Jumble Sale", group: "giveaway", route: "giveaway", role: "maker", aimed: false, fenceOnly: true, rarity: "rare", base: face(0, giveAway(HAND_CAP), c("drawByGiven"), c("loudByGiven", 1)), upgraded: face(0, giveAway(HAND_CAP), c("drawByGiven", 1), c("loudByGiven", 1)) },
  // The Volume and the Crowd: everything frightened at once and every thing near its nerve in the cage, once a fight.
  dinner_gong: { name: "The Dinner Gong", group: "volume", route: "volume", role: "maker", aimed: false, usedUp: true, fenceOnly: true, rarity: "rare", base: face(4, c("scareLoose", 3), c("runAll", 50)), upgraded: face(4, c("scareLoose", 3), c("runAll", 33)) },
} as const satisfies Record<string, Kind>;
