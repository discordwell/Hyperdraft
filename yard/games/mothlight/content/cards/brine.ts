// The Brine: Bleeding and the other marks, and what counts them.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, strike, block, draw, oil, grit, status, does, when, sparked, marks, brine, own, scale, just, on, rule, turnStart, card, habit } from "./kit.ts";

const itsBrine = { count: "statusStacks", status: "bleeding", target: { sel: "subject" } } as const;
const sel = (up: number) => (up ? "allEnemies" : "chosen");

export const brineCards: CardDef[] = [
  card("salt", "Salt Spray", "common", 1, (up) => [status("bleeding", 11, sel(up)), when(sparked, status("bleeding", 5, sel(up)))],
    "Apply $0. With 1 energy left, apply #1.0 more."),
  card("barb", "Fishhook", "common", 0, (up) => [status("bleeding", 5, sel(up)), up ? does("bleedAll") : does("bleed", 1, true)],
    ["Apply $0. The foe bleeds at once.",
    "Apply $0. They bleed at once."], { burns: true }),
  card("rust", "Blood in the Water", "common", 1, (up) => [hit(scale(brine, 11, 2)), ...(up ? [does("bleed", 1, true)] : [])],
    ["Deal $0.",
    "Deal $0. Then it bleeds at once."]),
  card("squid", "Ink Cloud", "common", 1, (up) => [status("shaken", 1, sel(up)), status("bleeding", scale(own("hand"), 5), sel(up))],
    "Apply $0~bare and $1."),
  card("buoy", "Red Buoy", "common", 1, (up) => [status("exposed", 2), status("bleeding", 5), draw(just(marks)), ...(up ? [grit(just(marks))] : [])],
    ["Apply $0 and $1. Draw $2.",
    "Apply $0 and $1. Draw $2, and gain as much Flame."]),
  // It asked for a foe even with no mark to move, and let go beside Pip it went back without a word (a stranger, 2026-12-23).
  card("drift", "Drift Net", "common", 1, (up) => [block(9), does("giveAll", 1 + up)],
    ["Gain $0. Move every mark on you to every foe.",
    "Gain $0. Move every mark on you to every foe, twice over."]),
  card("prism", "Prism", "uncommon", 1, (up) => [status("exposed", 2), status("bleeding", 6 + 3 * up), does("spread", 1, true)],
    ["Apply $0 and $1. Every other foe gains all the marks this one has.",
    "Apply $0 and $1. Every other foe gains all the marks this one has."]),
  card("spines", "Urchin Spines", "uncommon", 1, (up) => [status("bleeding", 5 + 2 * up), hit(just(brine), scale(marks, up))],
    "Apply $0. Deal $1~it."),
  card("shells", "Razor Shells", "uncommon", 1, (up) => [status("bleeding", 3), block(just(up ? own("allBleeding") : brine))],
    "Apply $0. Gain $1."),
  habit("shoal", "Feeding Frenzy", "uncommon", 1, () => [status("bleeding", 4, "allEnemies")], (up) => [on("marked", [strike(up ? scale(itsBrine, 8) : 12)])],
    ["Apply $0. From then on, for each kind of mark a card puts on a foe, deal $t0.0.",
    "Apply $0. From then on, for each kind of mark a card puts on a foe, deal it $t0.0."]),
  card("sting", "Nettle Sting", "uncommon", 1, (up) => [(up ? sweep : hit)(18), does("sting")],
    "Deal $0. Apply Bleeding equal to half the damage done.", { burns: true }),
  card("sparkle", "Sea Sparkle", "uncommon", 0, (up) => [status("bleeding", 5), oil(just(marks)), ...(up ? [draw(just(marks))] : [])],
    ["Apply $0. Gain $1~it.",
    "Apply $0. Gain $1~it, and draw as many cards."], { burns: true }),
  habit("red", "Red Tide", "rare", 1, () => [status("bleeding", 4, "allEnemies")], (up) => [rule("red", 1), ...(up ? [turnStart([status("bleeding", 4, "allEnemies")])] : [])],
    ["Apply $0. Your hits do 1 more damage for each Bleeding on the foe.",
    "Each turn, apply $0. Your hits do 1 more damage for each Bleeding on the foe."]),
  card("shark", "Blood Moon", "rare", 1, (up) => [status("bleeding", 5), status("bleeding", just(brine, 1 + up))],
    ["Apply $0. Then double its Bleeding.",
    "Apply $0. Then triple its Bleeding."], { burns: true }),
];
