// The Ash: cards burned out of the fight, what counts them, and what is worth more burned than played.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { exactly, hit, sweep, block, draw, oil, grit, status, next, does, each, either, sparked, burned, own, scale, just, atLeast, when, on, rule, card, habit } from "./kit.ts";

const burnt = just(own("burnt"));

export const ashCards: CardDef[] = [
  card("kindling", "Kindling", "common", 0, (up) => [up ? does("burnUpTo", 3) : does("burn"), draw(3)],
    ["Burn a card. Draw $1.",
    "Burn up to #0 cards. Draw $1."], { burns: true }),
  card("moult", "Moult", "common", 1, (up) => [up ? does("burnUpTo", 3) : does("burn"), when(atLeast(own("burnt"), 1), block(scale(burned, 5, 1)))],
    ["Burn a card to gain $1.0.",
    "Burn up to #0 cards to gain $1.0."]),
  card("ember", "Live Ember", "common", 1, (up) => [...(up ? [does("burnUpTo")] : []), hit(scale(burned, 11, 4))],
    ["Deal $0.",
    "You may burn a card. Deal $1."]),
  card("boat", "Paper Boat", "common", 1, () => [block(10)],
    ["Gain $0. When this burns, draw $b0.",
    "Gain $0. When this burns, draw $b0 and gain $b1."], { whenBurns: (up) => [draw(2), ...(up ? [block(6)] : [])] }),
  card("driftwood", "Driftwood", "common", 1, () => [hit(14)],
    ["Deal $0. When this burns, gain $b0 and deal $b1.",
    "Deal $0. When this burns, gain $b0 and deal $b1."], { whenBurns: (up) => [oil(1 + up), sweep(10 + 4 * up)] }),
  card("rocksalt", "Rock Salt", "common", 1, () => [hit(10), status("bleeding", 8)],
    "Deal $0. Apply $1. When this burns, apply $b0.", { whenBurns: (up) => [status("bleeding", up ? scale(burned, 9, 2) : 9, "allEnemies")] }),
  card("feed", "Feed the Wick", "common", 0, (up) => [up ? does("burnUpTo", 2) : does("burn"), each(own("burnt"), either(sparked, [grit(6)], [grit(4)]))],
    ["Burn a card. Gain $1.0!0, or #1.0.0 with 1 energy left.",
    "Burn up to #0 cards. For each, gain $1.0!0, or #1.0.0 with 1 energy left."]),
  card("sootfall", "Sootfall", "common", 1, (up) => [does("burnTop", 2), sweep(up ? scale(burned, 15, 3) : 15)],
    "Burn the top #0 cards of your draw pile. Deal $1."),
  habit("tinder", "Tinderbox", "uncommon", 1, (up) => [up ? does("burnUpTo", 3) : does("burn"), draw(just(own("burntCards")))], () => [on("burned", [draw(1)], exactly(own("firefly"), 0))],
    // With Fireflies counted, Ash Moths and two Fireflies went round without end (a test player, 2026-12-22).
    ["Whenever a card other than a Firefly burns, draw a card. Burn a card now.",
    "Whenever a card other than a Firefly burns, draw a card. Burn up to #0 cards now."]),
  card("kiln", "Salt Kiln", "uncommon", 1, (up) => [block(6), does("burnUpTo", up ? 99 : 2), grit(just(burned))],
    ["Gain $0. Burn up to #1 cards. Gain $2.",
    "Gain $0. Burn any number of cards. Gain $2."], { burns: true }),
  card("cinders", "Flying Cinders", "uncommon", 2, (up) => [does("burn"), (up ? sweep : hit)(9, scale(own("ashes"), 1))],
    "Burn a card. Deal $1."),
  // Free to burn with another card, but not free to play: it was played 60 times of 62 (readings, 2026-12-23).
  card("letters", "Letters Home", "uncommon", 1, () => [],
    ["When this burns, gain $b0 and draw $b1.",
    "When this burns, gain $b0 and $b1, and draw $b2."], { stays: true, burns: true, whenBurns: (up) => [grit(3), ...(up ? [oil(1)] : []), draw(1)] }),
  // Once a turn and no more: it comes back with the next one, and lies among the burned cards until then. It needed another card
  // to burn it, and lay in the choices: taken once in 32 offers (the strongest player, 2026-12-24). So on 1 energy it burns by
  // itself. Free to play it was then worth twice any other card, at any numbers; at 1 energy it is as good as its neighbours.
  card("elmo", "St. Elmo's Fire", "uncommon", 1, (up) => [hit(10), when(up ? exactly(own("near"), 1) : sparked, does("burnThis"))],
    ["Deal $0. With 1 energy left, it burns. When this burns, deal $b0. Next turn, it comes back to your hand.",
    "Deal $0. With 1 or 2 energy left, it burns. When this burns, deal $b0. Next turn, it comes back to your hand."], { whenBurns: (up) => [sweep(14 + 4 * up), next(does("unburn"))] }),
  card("ashmoths", "Ash Moths", "uncommon", 1, (up) => [does("burnUpTo", 2), does("firefly", just(own("burnt"), 2 + up))],
    ["Burn up to #0 cards. For each, put 2 Fireflies in your hand.",
    "Burn up to #0 cards. For each, put 3 Fireflies in your hand."]),
  card("sunrise", "Daybreak", "rare", 2, () => [does("burnUpTo", 2), sweep(scale(burned, 12, 5))],
    ["Burn up to #0 cards. Deal $1.",
    "Burn up to #0 cards. Deal $1. Costs 1 less for every 3 burned."], { less: (up) => (up ? { by: just(own("burnedBy3")) } : null) }),
  habit("boats", "Burn the Boats", "rare", 2, () => [does("spend", 0)], (up) => [rule("boats"), on("burned", [sweep(6 + 2 * up)])],
    "You start each turn with no energy. Your cards cost nothing, and all but Powers burn. When a card burns, deal $t0.0."),
  card("bonfire", "Beach Fire", "rare", 0, (up) => [does("burnHand"), draw(scale(own("burnt"), 1)), ...(up ? [oil(1)] : [])],
    ["Burn your hand. Draw as many cards and one more.",
    "Burn your hand. Draw as many cards and one more. Gain $2."], { burns: true }),
];
