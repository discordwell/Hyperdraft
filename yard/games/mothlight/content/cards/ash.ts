// The Ash: cards burned out of the fight, what counts them, and what is worth more burned than played.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, grit, does, either, sparked, burned, own, scale, just, on, rule, card, habit } from "./kit.ts";

const burnt = just(own("burnt"));

export const ashCards: CardDef[] = [
  card("kindling", "Kindling", "common", 0, (up) => [up ? does("burnUpTo", 3) : does("burn"), draw(3)],
    ["Burn a card. Draw $1.",
    "Burn up to #0 cards. Draw $1."], { burns: true }),
  card("moult", "Moult", "common", 1, (up) => [up ? does("burnUpTo", 3) : does("burn"), block(scale(burned, 3, 2))],
    ["Burn a card. Gain $1.",
    "Burn up to #0 cards. Gain $1."]),
  card("ember", "Live Ember", "common", 1, (up) => [...(up ? [does("burnUpTo")] : []), hit(scale(burned, 13, 5))],
    ["Deal $0.",
    "You may burn a card. Deal $1."]),
  card("boat", "Paper Boat", "common", 1, () => [block(11)],
    ["Gain $0. When this burns, draw $b0.",
    "Gain $0. When this burns, draw $b0 and gain $b1."], { whenBurns: (up) => [draw(2), ...(up ? [block(6)] : [])] }),
  card("driftwood", "Driftwood", "common", 1, () => [hit(17)],
    ["Deal $0. When this burns, gain $b0 and deal $b1.",
    "Deal $0. When this burns, gain $b0 and deal $b1."], { whenBurns: (up) => [oil(1 + up), sweep(8 + 4 * up)] }),
  card("feed", "Feed the Wick", "common", 0, (up) => (up
    ? [does("burnUpTo", 2), either(sparked, [grit(just(own("burnt"), 5))], [grit(just(own("burnt"), 4))])]
    : [does("burn"), either(sparked, [grit(6)], [grit(4)])]),
    ["Burn a card. Gain $1!0, or #1.0 with 1 energy left.",
    "Burn up to #0 cards. Gain 4 Flame for each, or 5 with 1 energy left."]),
  card("sootfall", "Sootfall", "common", 1, (up) => [does("burnTop", 2), sweep(up ? scale(burned, 12, 3) : 16)],
    "Burn the top #0 cards of your draw pile. Deal $1."),
  habit("tinder", "Tinderbox", "uncommon", 0, (up) => [up ? does("burnUpTo", 3) : does("burn"), draw(burnt)], () => [on("burned", [draw(1)])],
    ["Whenever a card burns, draw a card. Burn a card now.",
    "Whenever a card burns, draw a card. Burn up to #0 cards now."]),
  card("kiln", "Salt Kiln", "uncommon", 1, (up) => [block(6), does("burnUpTo", up ? 99 : 2), grit(just(burned))],
    ["Gain $0. Burn up to #1 cards. Gain $2.",
    "Gain $0. Burn any number of cards. Gain $2."], { burns: true }),
  card("cinders", "Flying Cinders", "uncommon", 1, (up) => [does("burn"), (up ? sweep : hit)(6, scale(burned, 1))],
    "Burn a card. Deal $1."),
  card("letters", "Letters Home", "uncommon", 0, () => [],
    ["When this burns, gain $b0 and draw $b1.",
    "When this burns, gain $b0 and $b1, and draw $b2."], { stays: true, burns: true, whenBurns: (up) => [grit(3), ...(up ? [oil(1)] : []), draw(2)] }),
  card("ashmoths", "Ash Moths", "uncommon", 0, (up) => [does("burnUpTo", up ? 99 : 2), does("firefly", just(own("burnt"), 2))],
    ["Burn up to #0 cards. For each, put 2 Fireflies in your hand.",
    "Burn any number of cards. For each, put 2 Fireflies in your hand."]),
  card("sunrise", "Daybreak", "rare", 2, () => [does("burnUpTo", 2), sweep(scale(burned, 16, 10))],
    ["Burn up to #0 cards. Deal $1.",
    "Burn up to #0 cards. Deal $1. Costs 1 less for every 3 burned."], { less: (up) => (up ? { by: just(own("burnedBy3")) } : null) }),
  habit("boats", "Burn the Boats", "rare", 2, () => [], (up) => [rule("boats"), on("burned", [sweep(8 + 4 * up)])],
    "Your cards cost nothing, and every card you play burns. Whenever a card burns, deal $t0.0."),
  card("bonfire", "Beach Fire", "rare", 0, (up) => [does("burnHand"), draw(scale(own("burnt"), 1)), ...(up ? [oil(1)] : [])],
    ["Burn your hand. Draw as many cards and one more.",
    "Burn your hand. Draw as many cards and one more. Gain $2."], { burns: true }),
];
