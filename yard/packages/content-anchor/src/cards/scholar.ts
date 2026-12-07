// Bible part 4 section 5: the 13 Scholar (book) reward cards, in the section's
// table order. Cross-Reference, Deduce and Eureka are part 1's samples.

import type { CardDef, Count, Effect } from "@yard/core";
import { cardId } from "@yard/core";
import { block, damage, draw, face, fill, gainEnergy } from "../dsl.ts";

const otherCards: Count = { count: "differentSymbols", in: "otherCards" };
const windowSymbols: Count = { count: "differentSymbols", in: "window" };

const nextTurn = (...effect: Effect): Effect => [{ op: "delay", effect }];

export const scholarCards: readonly CardDef[] = [
  {
    id: cardId("cross_reference"), name: "Cross-Reference", rarity: "common", archetype: "scholar", type: "skill", symbols: ["lens", "key", "book"],
    base: face(1, [draw(2)]),
    upgraded: face(1, [draw(3)]),
  },
  {
    id: cardId("deduce"), name: "Deduce", rarity: "common", archetype: "scholar", type: "skill", symbols: ["book"],
    base: face(1, [fill(1)], ["exhaust"]),
    upgraded: face(1, [fill(2)], ["exhaust"]),
  },
  {
    id: cardId("index_cards"), name: "Index Cards", rarity: "common", archetype: "scholar", type: "skill", symbols: ["boot", "lips", "book"],
    base: { ...face(1, [block(6)]), spent: [block(2)] },
    upgraded: { ...face(1, [block(9)]), spent: [block(3)] },
  },
  {
    id: cardId("make_the_connection"), name: "Make the Connection", rarity: "common", archetype: "scholar", type: "skill", symbols: ["lips"],
    base: face(1, [draw({ base: 1, per: 1, of: { count: "filledSteps" } })]),
    upgraded: face(1, [draw({ base: 2, per: 1, of: { count: "filledSteps" } })]),
  },
  {
    id: cardId("lateral_thinking"), name: "Lateral Thinking", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["book", "wild"],
    base: face(1, [draw(2), { op: "if", cond: { cond: "compare", of: otherCards, atLeast: 4 }, then: [gainEnergy(1)], else: [] }]),
    upgraded: face(1, [draw(3), { op: "if", cond: { cond: "compare", of: otherCards, atLeast: 4 }, then: [gainEnergy(1)], else: [] }]),
  },
  {
    id: cardId("process_of_elimination"), name: "Process of Elimination", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["lens", "book"],
    base: face(1, [{ op: "exhaustFromHand", n: 2 }, draw(2)]),
    upgraded: face(1, [{ op: "exhaustFromHand", n: 3 }, draw(2)]),
  },
  {
    id: cardId("train_of_thought"), name: "Train of Thought", rarity: "uncommon", archetype: "scholar", type: "habit", symbols: ["book"],
    base: { ...face(1, []), passives: { triggers: [{ on: "hunch", when: null, effect: nextTurn(gainEnergy(1), draw(1)) }], statics: [] } },
    upgraded: { ...face(0, []), passives: { triggers: [{ on: "hunch", when: null, effect: nextTurn(gainEnergy(1), draw(1)) }], statics: [] } },
  },
  {
    id: cardId("loose_thread"), name: "Loose Thread", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["boot", "lips", "key"],
    base: { ...face(1, [draw(1)]), spent: nextTurn(draw(2)) },
    upgraded: { ...face(0, [draw(1)]), spent: nextTurn(draw(2)) },
  },
  {
    id: cardId("second_opinion"), name: "Second Opinion", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["wild"],
    // Every optional step asks for 1, so Fill 2 and 3 placed 1; the upgrade draws instead (review R19, 2026-12-03).
    base: face(1, [{ op: "fill", n: 1, on: "optional" }, draw(1)]),
    upgraded: face(1, [{ op: "fill", n: 1, on: "optional" }, draw(2)]),
  },
  {
    id: cardId("elementary"), name: "Elementary", rarity: "uncommon", archetype: "scholar", type: "attack", symbols: ["lens"],
    base: face(1, [damage({ base: 0, per: 3, of: windowSymbols })]),
    upgraded: face(1, [damage({ base: 0, per: 4, of: windowSymbols })]),
  },
  {
    id: cardId("eureka"), name: "Eureka", rarity: "rare", archetype: "scholar", type: "habit", symbols: ["book", "book"],
    base: { ...face(1, []), passives: { triggers: [], statics: [{ mod: "hunchBonus", n: 1 }] } },
    upgraded: { ...face(0, []), passives: { triggers: [], statics: [{ mod: "hunchBonus", n: 1 }] } },
  },
  {
    id: cardId("leap_of_logic"), name: "Leap of Logic", rarity: "rare", archetype: "scholar", type: "skill", symbols: ["book"],
    base: face(2, [fill({ base: 0, per: 1, of: otherCards })], ["exhaust"]),
    upgraded: face(1, [fill({ base: 0, per: 1, of: otherCards })], ["exhaust"]),
  },
  {
    id: cardId("mind_palace"), name: "Mind Palace", rarity: "rare", archetype: "scholar", type: "habit", symbols: ["book", "wild"],
    base: { ...face(2, []), passives: { triggers: [], statics: [{ mod: "hunchThreshold", n: 3 }] } },
    upgraded: { ...face(1, []), passives: { triggers: [], statics: [{ mod: "hunchThreshold", n: 3 }] } },
  },
];
