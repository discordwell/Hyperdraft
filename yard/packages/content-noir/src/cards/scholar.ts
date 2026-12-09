// Bible part 4 section 5: the 13 Scholar (book) reward cards, in the section's
// table order. Cross-Reference, Deduce and Eureka are part 1's samples.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): the case's progress
// and the burned cards become damage; Airtight Case is uncommon, and Throw the Book at Him's upgrade no longer
// Exhausts.

import type { CardDef, Count, Effect, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, block, damage, draw, face, fill, gainEnergy } from "../dsl.ts";

const otherCards: Count = { count: "differentSymbols", in: "otherCards" };
const exhausted: Count = { count: "exhausted" };

// 2026-12-06, BRIEF 5.10 (a power that spikes in every deck): the Scholar's Demon Form turns the case's progress into
// damage to the room every turn: not an attack (rule 64), so no Grit and no Exposed, and Block takes it. In Leap of
// Logic's rare slot (0 of 51 offers). The spikes design measured 3 + 3 a step as the strongest card of its probes and
// every deck's pick; 2 + 2 keeps it the scholar's, who fills steps soonest.
const airtightCase: Passives = {
  triggers: [{ on: "turnStart", when: null, effect: [damage({ base: 3, per: 3, of: { count: "filledSteps" } }, { target: allEnemies })] }],
  statics: [],
};
// 2026-12-06, BRIEF 5.10 (scaling from several systems): a Hunch, the scholar's home, grows Grit for the fight. In
// Second Opinion's uncommon slot (merged into Off the Books, act1-rulings 16-17).
const method: Passives = { triggers: [{ on: "hunch", when: null, effect: [{ op: "gainGrit", n: 3 }] }], statics: [] };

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
    id: cardId("method"), name: "Method", rarity: "uncommon", archetype: "scholar", type: "habit", symbols: ["wild"],
    base: { ...face(1, []), passives: method },
    upgraded: { ...face(0, []), passives: method },
  },
  {
    // 2026-12-06, BRIEF 5.8 ("what would be my option for doing a big chunk of damage very quickly?"): Spire's Fiend
    // Fire in the scholar's voice, in Elementary's slot (merged into Theory, act1-rulings 16-17). Exhausted cards come
    // back after the fight (rule 97), so the cost is this fight's spends. Exhaust: one burning a fight.
    id: cardId("throw_the_book"), name: "Throw the Book at Him", rarity: "uncommon", archetype: "scholar", type: "attack", symbols: ["book"],
    base: face(1, [{ op: "exhaustFromHand", n: 4 }, damage(6, { times: { base: 1, per: 1, of: exhausted } })], ["exhaust"]),
    upgraded: face(1, [{ op: "exhaustFromHand", n: 4 }, damage(8, { times: { base: 1, per: 1, of: exhausted } })]),
  },
  {
    id: cardId("eureka"), name: "Eureka", rarity: "rare", archetype: "scholar", type: "habit", symbols: ["book", "book"],
    base: { ...face(1, []), passives: { triggers: [], statics: [{ mod: "hunchBonus", n: 1 }] } },
    upgraded: { ...face(0, []), passives: { triggers: [], statics: [{ mod: "hunchBonus", n: 1 }] } },
  },
  {
    id: cardId("airtight_case"), name: "Airtight Case", rarity: "uncommon", archetype: "scholar", type: "habit", symbols: ["book"],
    base: { ...face(2, []), passives: airtightCase },
    upgraded: { ...face(1, []), passives: airtightCase },
  },
  {
    id: cardId("mind_palace"), name: "Mind Palace", rarity: "rare", archetype: "scholar", type: "habit", symbols: ["book", "wild"],
    base: { ...face(2, []), passives: { triggers: [], statics: [{ mod: "hunchThreshold", n: 3 }] } },
    upgraded: { ...face(1, []), passives: { triggers: [], statics: [{ mod: "hunchThreshold", n: 3 }] } },
  },
];
