// Bible part 4 section 6: the 10 bridge cards, one per pair of archetypes, in
// the section's table order. Bar Brawl, Double Cross, Theory and Rumor Mill are
// part 1's samples.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): the multi-hits and
// the plain hits hit harder or more often, and Telegraphed's window is 2 (legwork.ts).

import type { CardDef } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, damage, draw, face, ifPaired, scry } from "../dsl.ts";

// 2026-12-06, BRIEF 5.10 (narrow conditions): 3, which Snoop's own Scry 3 opens, not 4; the window's size is 2 on extra
// loose (the file's head).
const windowAtLeast2 = { cond: "compare", of: { count: "windowSize" }, atLeast: 2 } as const;
const windowShows3 = { cond: "compare", of: { count: "differentSymbols", in: "window" }, atLeast: 3 } as const;

export const bridgeCards: readonly CardDef[] = [
  {
    id: cardId("telegraphed"), name: "Telegraphed", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "lens"],
    base: face(2, [damage(5, { times: 2 }), { op: "if", cond: windowAtLeast2, then: [damage(5, { times: 2 })], else: [] }]),
    upgraded: face(2, [damage(6, { times: 2 }), { op: "if", cond: windowAtLeast2, then: [damage(6, { times: 2 })], else: [] }]),
  },
  {
    id: cardId("bar_brawl"), name: "Bar Brawl", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "lips"],
    base: face(2, [damage(4, { times: 3, target: allEnemies })]),
    upgraded: face(2, [damage(5, { times: 3, target: allEnemies })]),
  },
  {
    id: cardId("double_cross"), name: "Double Cross", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "key"],
    base: face(1, [damage(8), ifPaired([damage(8)])]),
    upgraded: face(1, [damage(11), ifPaired([damage(11)])]),
  },
  {
    id: cardId("theory"), name: "Theory", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "book"],
    // 2026-12-06, BRIEF 5.10 (multi-hits times Grit): one hit and one more for each different symbol among the other cards
    // in hand, so every hit carries Grit. Elementary, the same card read from the window, merged into it (act1-rulings
    // 16-17); it topped out at one hit of 15 (20).
    base: face(1, [damage(4, { times: { base: 1, per: 1, of: { count: "differentSymbols", in: "otherCards" } } })]),
    upgraded: face(1, [damage(5, { times: { base: 1, per: 1, of: { count: "differentSymbols", in: "otherCards" } } })]),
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
    base: face(1, [scry(3), { op: "if", cond: windowShows3, then: [draw(2)], else: [] }]),
    upgraded: face(1, [scry(4), { op: "if", cond: windowShows3, then: [draw(2)], else: [] }]),
  },
  {
    id: cardId("squeeze"), name: "Squeeze", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lips", "key"],
    base: face(1, [apply("exposed", 2), ifPaired([apply("shaken", 2)])]),
    upgraded: face(1, [apply("exposed", 3), ifPaired([apply("shaken", 3)])]),
  },
  {
    id: cardId("rumor_mill"), name: "Rumor Mill", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lips", "book"],
    base: face(2, [apply("shaken", 2, allEnemies), apply("exposed", 2, allEnemies)]),
    upgraded: face(1, [apply("shaken", 2, allEnemies), apply("exposed", 2, allEnemies)]),
  },
  {
    id: cardId("filing_system"), name: "Filing System", rarity: "uncommon", archetype: "bridge", type: "habit", symbols: ["key", "book"],
    base: { ...face(1, []), passives: { triggers: [{ on: "cardSpent", when: null, effect: [block(2)] }], statics: [] } },
    upgraded: { ...face(0, []), passives: { triggers: [{ on: "cardSpent", when: null, effect: [block(2)] }], statics: [] } },
  },
];
