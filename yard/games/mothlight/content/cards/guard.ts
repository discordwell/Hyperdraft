// The Wall: Block that is kept, doubled, or given up in one blow.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, next, does, each, when, sparked, atLeast, guard, heat, own, scale, just, on, turnEnd, card, habit } from "./kit.ts";
import { spending } from "./glow.ts";

export const guardCards: CardDef[] = [
  card("shellback", "Shellback", "common", 1, () => [hit(scale(guard, 13))],
    ["Deal $0.",
    "Deal $0. With 15 or more Block, costs nothing."], { stays: true, less: (up) => (up ? { free: atLeast(guard, 15) } : null) }),
  card("jetty", "Breakwater", "common", 2, (up) => [block(12), (up ? sweep : hit)(just(guard))],
    "Gain $0. Deal $1."),
  card("reef", "Reef Knot", "common", 1, (up) => [block(5), up ? oil(just(own("twelves"))) : when(atLeast(guard, 12), oil(1))],
    ["Gain $0. With 12 or more Block, gain $1.0.",
    "Gain $0. Gain $1."], { burns: true }),
  card("raft", "Life Raft", "common", 1, (up) => [block(8), does("raft", 1 + up)],
    ["Gain $0. Your Block stays for your next turn.",
    "Gain $0. Your Block stays for your next #1 turns."]),
  card("wave", "Turn the Wave", "common", 1, (up) => [block(8), does("wave", 1 + up)],
    ["Gain $0. Until your next turn, foes take the damage your Block stops.",
    "Gain $0. Until your next turn, foes take twice the damage your Block stops."]),
  card("cupped", "Cupped Hands", "common", 0, (up) => [does("spend"), each(own("spent"), block(9), ...(up ? [draw(1)] : []))],
    ["Spend all but 1 energy. For each, gain $1.0.",
    "Spend all but 1 energy. For each, gain $1.0 and draw $1.1."], spending),
  card("keeper", "Lightkeeper", "uncommon", 1, (up) => [block(scale(own(up ? "keeper" : "lights"), 5, up ? 1 : 3))],
    "Gain $0.", { light: true }),
  habit("anchor", "Anchor Light", "uncommon", 2, () => [], (up) => [on("flame", [block(up ? just(own("came"), 4) : 7)])],
    "Whenever you gain Flame, gain $t0.0."),
  card("glass", "Sea Glass", "uncommon", 1, () => [block(4), block(just(guard))],
    "Gain $0. Then double your Block.", { burns: (up) => up === 0 }),
  card("breakers", "Breakers", "uncommon", 0, (up) => [does("drop"), sweep(just(own("dropped"), 3)), ...(up ? [next(block(just(own("dropped"))))] : [])],
    ["Lose all your Block. Deal $1.",
    "Lose all your Block. Deal $1. Next turn, gain it back."], {
    needs: () => ({ is: atLeast(guard, 1), why: "You have no Block to lose." }),
  }),
  habit("spray", "Spray", "uncommon", 1, () => [block(5)], (up) => [on(up ? "block" : "cardBlock", [sweep(4)])],
    ["Gain $0. Whenever a card gives you Block, deal $t0.0.",
    "Gain $0. Whenever you gain Block, deal $t0.0."]),
  card("twins", "Twin Stars", "uncommon", 0, (up) => [does("twice", 1 + up)],
    ["Your next card this turn happens twice.",
    "Your next #0 cards this turn happen twice."], { burns: true }),
  habit("wall", "Sea Wall", "rare", 2, () => [block(6)], (up) => [turnEnd([sweep(just(guard)), ...(up ? [when(sparked, sweep(just(guard)))] : [])])],
    ["Gain $0. When your turn ends, deal $t0.0.",
    "Gain $0. When your turn ends, deal $t0.0, and again with 1 energy left."]),
  card("mirror", "Mirror Bay", "rare", 2, () => [hit(scale(guard, 7), 3)],
    ["Deal $0.",
    "Deal $0. Costs 1 less for each turn it stayed."], { stays: true, less: (up) => (up ? { by: just(own("stayed")) } : null) }),
];
