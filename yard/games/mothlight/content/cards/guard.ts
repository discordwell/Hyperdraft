// The Wall: Block that is kept, doubled, or given up in one blow.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, grit, status, next, does, each, when, atLeast, guard, own, scale, just, on, turnStart, card, habit } from "./kit.ts";
import { spending } from "./glow.ts";

export const guardCards: CardDef[] = [
  card("shellback", "Shellback", "common", 1, () => [hit(scale(guard, 11))],
    ["Deal $0.",
    "Deal $0. With 15 or more Block, costs nothing."], { stays: true, less: (up) => (up ? { free: atLeast(guard, 15) } : null) }),
  card("jetty", "Breakwater", "common", 2, (up) => [block(12), (up ? sweep : hit)(just(guard))],
    "Gain $0. Deal $1."),
  card("reef", "Reef Knot", "common", 1, (up) => [block(5 + 3 * up), when(atLeast(guard, 12), oil(1))],
    "Gain $0. With 12 or more Block, gain $1.0."),
  card("raft", "Life Raft", "common", 1, (up) => [block(8), does("raft", 1 + up)],
    ["Gain $0. Your Block stays for your next turn.",
    "Gain $0. Your Block stays for your next #1 turns."]),
  card("wave", "Turn the Wave", "common", 1, (up) => [block(8), does("wave", 1 + up)],
    ["Gain $0. Until your next turn, foes take the damage your Block stops.",
    "Gain $0. Until your next turn, foes take twice the damage your Block stops."]),
  card("cupped", "Cupped Hands", "common", 0, (up) => [does("spend"), each(own("spent"), block(9), ...(up ? [draw(1)] : []))],
    ["Spend all but 1 energy. For each, gain $1.0.",
    "Spend all but 1 energy. For each, gain $1.0 and draw $1.1."], spending),
  card("keeper", "Lightkeeper", "uncommon", 1, (up) => [block(scale(own(up ? "keeper" : "lights"), 6, up ? 1 : 4))],
    "Gain $0.", { light: true }),
  habit("anchor", "Anchor Light", "uncommon", 2, (up) => [block(up ? 9 : 5), grit(3)], (up) => [on("flame", [block(up ? just(own("came"), 3) : 5)])],
    "Whenever you gain Flame, gain $t0.0. Gain $1 now."),
  // Holes in whatever it stands in: with Block alone to eat it lay in the hand in 141 turns and was played in 29 (test players, 2026-12-24).
  card("eaten", "Moth-Eaten", "uncommon", 0, (up) => [status("exposed", just(own("bare")), up ? "allEnemies" : "chosen"), up ? does("eatAll") : does("eat", 1, true)],
    ["Eat all of a foe's Block. It is yours now. If it has none, apply 1 Exposed.",
    "Eat the Block of every foe. It is yours now. Each foe with none gets 1 Exposed."], { stays: true }),
  card("glass", "Sea Glass", "uncommon", 1, () => [block(4), block(just(guard))],
    "Gain $0. Then double your Block.", { burns: (up) => up === 0 }),
  card("keelhaul", "Keelhaul", "uncommon", 1, (up) => [block(6), status("bleeding", just(own("halfBlock")), up ? "allEnemies" : "chosen")],
    "Gain $0. Apply $1."),
  card("breakers", "Breakers", "uncommon", 1, (up) => [does("drop"), sweep(scale(own("dropped"), 12, 2)), ...(up ? [next(block(just(own("dropped"))))] : [])],
    ["Lose all your Block. Deal $1.",
    "Lose all your Block. Deal $1. Next turn, gain it back."]),
  habit("spray", "Spray", "uncommon", 1, () => [block(5)], (up) => [on(up ? "block" : "cardBlock", [sweep(4)])],
    ["Gain $0. Whenever a card gives you Block, deal $t0.0.",
    "Gain $0. Whenever you gain Block, deal $t0.0."]),
  card("twins", "Twin Stars", "uncommon", 0, (up) => [does("twice", 1 + up)],
    ["Your next card this turn happens twice.",
    "Your next #0 cards this turn happen twice."], { burns: true }),
  // It dealt all your Block as your turn ended, before a foe had struck: from then on blocking was attacking, and there was
  // nothing left to choose (three guests of three, 2026-12-23). What the foes break of it is not thrown.
  habit("wall", "Sea Wall", "rare", 1, () => [block(12)], (up) => [turnStart([sweep(just(own("kept")), 1 + up)])],
    ["Gain $0. When your turn starts, the Block you have left{kept} hits every foe.",
    "Gain $0. When your turn starts, the Block you have left{kept} hits every foe twice."]),
  card("mirror", "Mirror Bay", "rare", 2, () => [hit(scale(guard, 7), 2)],
    ["Deal $0.",
    "Deal $0. Costs 1 less for each turn it stayed."], { stays: true, less: (up) => (up ? { by: just(own("stayed")) } : null) }),
];
