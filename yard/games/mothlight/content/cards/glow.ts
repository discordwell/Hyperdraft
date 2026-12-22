// The Wick: energy held back. Landing on 1 pays, some cards land there several times a turn, and the lantern's lights
// are a second store.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, grit, next, does, each, when, either, exactly, atLeast, left, sparked, energy, heat, own, scale, just, on, rule, card, habit } from "./kit.ts";

const lit = atLeast(own("lights"), 1);
const dark = exactly(own("lights"), 0);
export const spending = { needs: () => ({ is: atLeast(energy, 2), why: "It needs 2 energy or more to spend." }) };

export const glowCards: CardDef[] = [
  card("pilot", "Lantern Spark", "common", 1, (up) => [hit(14), up ? grit(just(own("caught"), 3)) : when(sparked, grit(3))],
    ["Deal $0. With 1 energy left, gain $1.0.",
    "Deal $0. Gain $1."]),
  card("trim", "Trim the Wick", "common", 1, (up) => [block(8), when(up ? exactly(own("near"), 1) : sparked, draw(2))],
    ["Gain $0. With 1 energy left, draw $1.0.",
    "Gain $0. With 1 or 2 energy left, draw $1.0."]),
  card("stump", "Candle Stub", "common", 1, (up) => [when(left(0), oil(1)), does("catch", up ? just(own("caught")) : 2)],
    ["With 0 energy left, gain #0.0. The wick catches #1 more times.",
    "With 0 energy left, gain #0.0. The wick catches again for each time it caught this turn."], { burns: true }),
  card("wisp", "Marsh Wisp", "common", 0, () => [oil(1), does("shadow", 2)],
    "Gain $0. Put #1 Shadows on top of your draw pile.", { burns: true, stays: (up) => up === 1 }),
  habit("pilotlight", "Pilot Light", "common", 1, () => [], (up) => [on("catch", [sweep(up ? scale(heat, 12) : 12)])],
    "Whenever the wick catches, deal $t0.0."),
  card("cover", "Cover the Lamp", "common", 1, (up) => [block(8), does("cover", 1 + up)],
    ["Gain $0. However you win this fight, your lantern stays lit.",
    "Gain $0. However you win this fight, your lantern gains a light."], { burns: true, light: true }),
  card("match", "Strike a Match", "common", 0, (up) => [either(dark, up ? [grit(6), oil(1)] : [grit(6)], [grit(2)])],
    ["Gain $0!0, or #0.0 while your lantern is dark.",
    "Gain $0!0, or $0.0 and $0.1 while your lantern is dark."], { burns: true }),
  card("spark", "Spark Shower", "uncommon", 1, (up) => [(up ? sweep : hit)(8, scale(own("caught"), 1))],
    "Deal $0."),
  card("pour", "Pour the Oil", "uncommon", 0, (up) => [does("spend"), each(own("spent"), grit(4), block(4), ...(up ? [draw(1)] : []))],
    ["Spend all but 1 energy. For each, gain $1.0 and $1.1.",
    "Spend all but 1 energy. For each, gain $1.0 and $1.1, and draw $1.2."], { burns: true, ...spending }),
  card("ends", "Burn Both Ends", "uncommon", 0, (up) => [up ? does("putOutOrHurt", 5) : does("putOut"), oil(1), draw(2)],
    ["Put out a light in your lantern. Gain $1 and draw $2.",
    "Put out a light, or lose #0 health in the dark. Gain $1 and draw $2."], {
    burns: true, light: true,
    needs: (up) => (up ? { is: lit, or: atLeast(own("health"), 6), why: "It needs a light, or more than 5 health." } : { is: lit, why: "It needs a light in your lantern." }),
  }),
  habit("vigil", "Night Watch", "rare", 1, () => [block(6)], (up) => [
    on("dusk", up ? [next(draw(3), oil(scale(own("watched"), 1))), does("watch")] : [next(oil(1), draw(3))], sparked),
  ],
    ["Gain $0. End your turn with 1 energy: next turn, gain $t0.0.0 and draw $t0.0.1.",
    "Gain $0. End your turn with 1 energy: next turn, draw $t0.0.0 and gain $t0.0.1."]),
  habit("smoulder", "Smoulder", "rare", 1, () => [], (up) => (up ? [rule("asOne", 0), rule("asOne", 2)] : [rule("asOne", 0)]),
    ["0 energy counts as 1.",
    "0 energy and 2 energy both count as 1."]),
  habit("everlamp", "Everburning Lamp", "rare", 2, () => [], (up) => [on("catch", [does("burnTop"), oil(just(own(up ? "burntCost" : "burnt")))])],
    ["Whenever the wick catches, burn the top card of your draw pile and gain 1 energy.",
    "Whenever the wick catches, burn the top card of your draw pile and gain its cost in energy, at least 1."]),
  card("furnace", "White Flame", "rare", 0, (up) => [grit(just(heat)), does("putOut", 99), ...(up ? [draw(just(own("out")))] : [])],
    ["Double your Flame. Put out every light in your lantern.",
    "Double your Flame. Put out every light in your lantern and draw a card for each."], { burns: true }),
];
