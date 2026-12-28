// The Wick: energy held back. Landing on 1 pays, some cards land there several times a turn, and the lantern's lights
// are a second store.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, grit, feeds, takeFlame, next, does, each, when, either, exactly, atLeast, left, sparked, energy, heat, own, scale, just, on, rule, card, habit } from "./kit.ts";

const lit = atLeast(own("lights"), 1);
const dark = exactly(own("lights"), 0);
/** The Flame a sip costs now. */
const sip = scale(own("sips"), 2);
export const spending = { needs: () => ({ is: atLeast(energy, 2), why: "It needs 2 energy or more to spend." }) };

export const glowCards: CardDef[] = [
  card("pilot", "Lantern Spark", "common", 1, (up) => [hit(14), up ? grit(just(own("caught"), 4)) : when(sparked, grit(4))],
    ["Deal $0. With 1 energy left, gain $1.0.",
    "Deal $0. Gain $1."]),
  card("trim", "Trim the Wick", "common", 1, (up) => [block(10), when(up ? exactly(own("near"), 1) : sparked, draw(2))],
    ["Gain $0. With 1 energy left, draw $1.0.",
    "Gain $0. With 1 or 2 energy left, draw $1.0."]),
  card("stump", "Candle Stub", "common", 0, () => [when(left(0), oil(1)), does("catch", 2)],
    "With 0 energy left, gain #0.0. Counts as coming to 1 energy #1 more times.", { burns: true, stays: (up) => up === 1 }),
  card("wisp", "Marsh Wisp", "common", 0, () => [oil(1), does("shadow")],
    "Gain $0. Put a Shadow on top of your draw pile.", { burns: true, stays: (up) => up === 1 }),
  habit("pilotlight", "Pilot Light", "common", 1, () => [block(7)], (up) => [on("catch", [sweep(up ? scale(heat, 6) : 6)])],
    "Gain $0. Each time you come to 1 energy, deal $t0.0."),
  card("toflame", "Moth to a Flame", "common", 1, (up) => [takeFlame(up ? "allEnemies" : "chosen"), (up ? sweep : hit)(13)],
    ["Take all the Flame a foe has. Then deal $1.",
    "Take all the Flame every foe has. Then deal $1."]),
  // It gave 2 Flame in the next fight for each energy left, and that paid for staying in a fight that was won, to save energy up
  // (2026-12-24): what is kept past a fight is one light, however long you stay.
  card("leftlight", "Leave a Light On", "common", 1, () => [block(10)],
    ["Gain $0. Win holding this with any energy left, and your lantern gains a light.",
    "Gain $0. Win holding this, and your lantern gains a light."], { stays: true, light: true, held: (up) => ({ least: up ? 0 : 1 }) }),
  // Leave a Light On came in its place on 2026-12-24: one of those cards that are `GONE` (content/cards.ts).
  card("cover", "Shelter the Lamp", "special", 1, (up) => [block(11), does("cover", 1 + up)],
    ["Gain $0. However you win this fight, your lantern stays lit.",
    "Gain $0. However you win this fight, your lantern gains a light."], { burns: true, light: true }),
  card("match", "Strike a Match", "common", 0, (up) => [either(dark, up ? [grit(6), oil(1)] : [grit(6)], [grit(2)])],
    ["Gain $0!0, or #0.0 while your lantern is dark.",
    "Gain $0!0, or $0.0 and $0.1 while your lantern is dark."], { burns: true }),
  card("spark", "Spark Shower", "uncommon", 1, (up) => [(up ? sweep : hit)(11, scale(own("caught"), 1))],
    "Deal $0."),
  card("pour", "Pour the Oil", "uncommon", 0, (up) => [does("spend"), each(own("spent"), grit(3), block(5), ...(up ? [draw(1)] : []))],
    ["Spend all but 1 energy. For each, gain $1.0 and $1.1.",
    "Spend all but 1 energy. For each, gain $1.0 and $1.1, and draw $1.2."], { burns: true, ...spending }),
  card("ends", "Burn Both Ends", "uncommon", 0, (up) => [draw(2 + up), when(lit, does("putOut"), oil(1))],
    "Draw $0. While your lantern is lit, put out one of its lights and gain $1.1.", { burns: true }),
  // A sip dearer each time: at one price some decks drank for ever.
  card("drink", "Drink the Lamp Dry", "uncommon", 0, (up) => [does("lose", sip), oil(1), ...(up ? [next(grit(sip))] : []), does("back"), does("sip")],
    ["Lose $0. Gain $1. Take this card back.",
    "Lose $0. Gain $1. Take this card back now, and the Flame next turn."], { needs: () => ({ is: atLeast(own("sippable"), 1), why: "It takes more Flame than you have." }) }),
  card("lookthere", "Look Over There", "uncommon", 1, (up) => [feeds(5 + 5 * up, "chosen"), does("decoy")],
    "Give a foe $0. Until your next turn, foes hit whoever has the most Flame: you or one of them.", { burns: true }),
  habit("vigil", "Night Watch", "rare", 1, () => [block(6)], (up) => [
    // It paid an energy more each time, and with 8 to 14 of them no turn was hard to end on 1 (three guests, 2026-12-23).
    on("dusk", [next(oil(1 + up), draw(2))], sparked),
  ],
    "Gain $0. End your turn with 1 energy: next turn, gain $t0.0.0 and draw $t0.0.1."),
  habit("smoulder", "Smoulder", "rare", 0, () => [], (up) => [rule("asOne", 0), ...(up ? [] : [on("empty", [does("shadow")])])],
    ["0 energy counts as 1, but not as you win. Each time you come to 0, put a Shadow on top of your draw pile.",
    "0 energy counts as 1, but not as you win."]),
  // Each time, it made every card that costs 1 free from the turn it was played (a guest, 2026-12-22); so that is the upgrade.
  habit("everlamp", "Everburning Lamp", "rare", 2, () => [grit(3)], (up) => [on("catch", [does("burnTop"), oil(just(own("burnt")))], up ? null : exactly(own("nth"), 1))],
    ["Gain $0. The first time you come to 1 energy each turn, burn the top card of your draw pile for 1 energy.",
    "Gain $0. Each time you come to 1 energy, burn the top card of your draw pile for 1 energy."]),
  card("furnace", "White Flame", "rare", 1, (up) => [does("putOut", 99), grit(scale(own("out"), 5, 4 + up))],
    "Put out every light in your lantern. Gain $1.", { burns: true }),
  card("blowout", "Blow Out the Lamp", "rare", 0, (up) => [does("putOut", 99), does(up ? "dazzles" : "misses", just(own("out")))],
    ["Put out every light in your lantern. For each, the next hit on you misses.",
    "Put out every light in your lantern. For each, the next hit on you misses, and you gain 3 Flame as it does."], { burns: true, light: true, needs: () => ({ is: lit, why: "Your lantern is dark." }) }),
];
