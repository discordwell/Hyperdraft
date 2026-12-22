// The Ash: cards burned out of the fight, what counts them, and what is worth more burned than played.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, grit, does, either, sparked, burned, own, scale, just, on, rule, card, habit } from "./kit.ts";

const burnt = just(own("burnt"));

export const ashCards: CardDef[] = [
  card("kindling", "Kindling", "common", 0, (up) => (up ? [does("burnUpTo", 3), draw(scale(own("burnt"), 1))] : [does("burn"), draw(2)]),
    ["Burn a card. Draw $1.",
    "Burn up to #0 cards. Draw as many."], { burns: true }),
  card("moult", "Moult", "common", 1, (up) => [up ? does("burnUpTo", 3) : does("burn"), block(scale(burned, 3, 2))],
    ["Burn a card. Gain $1.",
    "Burn up to #0 cards. Gain $1."]),
  card("ember", "Live Ember", "common", 1, (up) => [...(up ? [does("burnUpTo")] : []), hit(scale(burned, 10, 5))],
    ["Deal $0.",
    "You may burn a card. Deal $1."]),
  card("boat", "Paper Boat", "common", 1, () => [block(8)],
    ["Gain $0. When this burns, draw $b0.",
    "Gain $0. When this burns, draw $b0 and gain $b1."], { whenBurns: (up) => [draw(2), ...(up ? [block(6)] : [])] }),
  card("driftwood", "Driftwood", "common", 1, () => [hit(13)],
    ["Deal $0. When this burns, gain $b0 and deal $b1.",
    "Deal $0. When this burns, gain $b0 and deal $b1."], { whenBurns: (up) => [oil(1 + up), sweep(8 + 4 * up)] }),
  card("feed", "Feed the Wick", "common", 0, (up) => (up
    ? [does("burnUpTo", 2), either(sparked, [grit(just(own("burnt"), 3))], [grit(just(own("burnt"), 2))])]
    : [does("burn"), either(sparked, [grit(4)], [grit(2)])]),
    ["Burn a card. Gain $1!0, or #1.0 with 1 energy left.",
    "Burn up to #0 cards. Gain 2 Flame for each, or 3 with 1 energy left."]),
  card("sootfall", "Sootfall", "common", 1, (up) => [does("burnTop", 3), sweep(up ? scale(burned, 8, 3) : 12)],
    "Burn the top #0 cards of your draw pile. Deal $1."),
  habit("tinder", "Tinderbox", "uncommon", 1, (up) => [up ? does("burnUpTo", 3) : does("burn"), draw(burnt)], () => [on("burned", [draw(1)])],
    ["Whenever a card burns, draw a card. Burn a card now.",
    "Whenever a card burns, draw a card. Burn up to #0 cards now."]),
  card("kiln", "Salt Kiln", "uncommon", 1, (up) => [block(6), does("burnUpTo", up ? 99 : 2), grit(just(burned))],
    ["Gain $0. Burn up to #1 cards. Gain $2.",
    "Gain $0. Burn any number of cards. Gain $2."], { burns: true }),
  card("cinders", "Flying Cinders", "uncommon", 1, (up) => [(up ? sweep : hit)(4, scale(burned, 1))],
    "Deal $0."),
  card("letters", "Letters Home", "uncommon", 0, () => [],
    ["Cannot be played. When this burns, gain $b0 and draw $b1.",
    "Cannot be played. When this burns, gain $b0 and $b1, and draw $b2."], { stays: true, refuses: true, whenBurns: (up) => [grit(4), ...(up ? [oil(1)] : []), draw(2)] }),
  card("ashmoths", "Ash Moths", "uncommon", 0, (up) => [does("burnUpTo", up ? 99 : 2), does("firefly", just(own("burnt"), 2))],
    ["Burn up to #0 cards. For each, put 2 Fireflies in your hand.",
    "Burn any number of cards. For each, put 2 Fireflies in your hand."]),
  card("sunrise", "Daybreak", "rare", 2, () => [sweep(scale(burned, 8, 10))],
    ["Deal $0.",
    "Deal $0. Costs 1 less for every 3 burned."], { less: (up) => (up ? { by: just(own("burnedBy3")) } : null) }),
  habit("boats", "Burn the Boats", "rare", 2, (up) => (up ? [draw(3)] : []), () => [rule("boats"), { mod: "drawPerTurn", delta: 2 }],
    ["Your cards cost nothing, and every card you play burns. Draw 2 more cards each turn.",
    "Draw $0. Your cards cost nothing, and every card you play burns. Draw 2 more cards each turn."]),
  card("bonfire", "Beach Fire", "rare", 0, (up) => [does("burnHand"), draw(burnt), ...(up ? [oil(1)] : [])],
    ["Burn your hand. Draw as many cards.",
    "Burn your hand. Draw as many cards and gain $2."], { burns: true }),
];
