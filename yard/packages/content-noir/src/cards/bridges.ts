// Bible part 4 section 6: the bridge cards, one per pair of archetypes. Bar
// Brawl, Double Cross, Theory and Rumor Mill are part 1 samples and live in
// rewards.ts.

import type { CardDef } from "@yard/core";
import { cardId } from "@yard/core";
import { apply, block, damage, draw, face, ifPaired, scry } from "../dsl.ts";

const windowAtLeast4 = { cond: "compare", of: { count: "windowSize" }, atLeast: 4 } as const;
const windowShows4 = { cond: "compare", of: { count: "differentSymbols", in: "window" }, atLeast: 4 } as const;

export const bridgeCards: readonly CardDef[] = [
  {
    id: cardId("telegraphed"), name: "Telegraphed", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "lens"],
    base: face(2, [damage(4, { times: 2 }), { op: "if", cond: windowAtLeast4, then: [damage(4, { times: 2 })], else: [] }]),
    upgraded: face(2, [damage(5, { times: 2 }), { op: "if", cond: windowAtLeast4, then: [damage(5, { times: 2 })], else: [] }]),
  },
  {
    id: cardId("dig_up_dirt"), name: "Dig Up Dirt", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lens", "lips"],
    base: face(1, [scry(2), apply("shaken", { base: 0, per: 1, of: { count: "windowSize" } })]),
    upgraded: face(1, [scry(3), apply("shaken", { base: 0, per: 1, of: { count: "windowSize" } })]),
  },
  {
    id: cardId("stack_the_deck"), name: "Stack the Deck", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lens", "key"],
    base: face(1, [scry(3), { op: "topdeck", n: 1 }]),
    upgraded: face(1, [scry(4), { op: "topdeck", n: 1 }]),
  },
  {
    id: cardId("cross_check"), name: "Cross-Check", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lens", "book"],
    base: face(1, [scry(3), { op: "if", cond: windowShows4, then: [draw(2)], else: [] }]),
    upgraded: face(1, [scry(4), { op: "if", cond: windowShows4, then: [draw(2)], else: [] }]),
  },
  {
    id: cardId("squeeze"), name: "Squeeze", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lips", "key"],
    base: face(1, [apply("exposed", 2), ifPaired([apply("shaken", 2)])]),
    upgraded: face(1, [apply("exposed", 3), ifPaired([apply("shaken", 3)])]),
  },
  {
    id: cardId("filing_system"), name: "Filing System", rarity: "uncommon", archetype: "bridge", type: "habit", symbols: ["key", "book"],
    base: { ...face(1, []), passives: { triggers: [{ on: "cardSpent", when: null, effect: [block(2)] }], statics: [] } },
    upgraded: { ...face(0, []), passives: { triggers: [{ on: "cardSpent", when: null, effect: [block(2)] }], statics: [] } },
  },
];
