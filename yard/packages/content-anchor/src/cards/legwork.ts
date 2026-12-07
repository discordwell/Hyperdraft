// Bible part 4 section 2: the 13 Legwork (lens) reward cards, in the section's
// table order. Canvass and Paper Trail are part 1's samples.

import type { CardDef, Condition, Count, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, block, damage, draw, face, gainEnergy, scry } from "../dsl.ts";

const window: Count = { count: "windowSize" };
const windowHolds = (n: number): Condition => ({ cond: "compare", of: window, atLeast: n });

const longWayRound: Passives = { triggers: [{ on: "scried", when: null, effect: [draw(1)] }], statics: [] };
const aheadOfTheStory: Passives = { triggers: [], statics: [{ mod: "spendFromWindow" }] };
const caseBoard: Passives = { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1, when: windowHolds(4) }] };

export const legworkCards: readonly CardDef[] = [
  {
    id: cardId("canvass"), name: "Canvass", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens", "lips"],
    base: face(1, [scry(4)]),
    upgraded: face(1, [scry(6)]),
  },
  {
    id: cardId("shoe_leather"), name: "Shoe Leather", rarity: "common", archetype: "legwork", type: "attack", symbols: ["lens"],
    base: face(1, [damage(5), scry(2)]),
    upgraded: face(1, [damage(7), scry(3)]),
  },
  {
    id: cardId("peephole"), name: "Peephole", rarity: "common", archetype: "legwork", type: "skill", symbols: ["wild"],
    base: face(0, [scry(2)]),
    upgraded: face(0, [scry(3)]),
  },
  {
    id: cardId("stakeout"), name: "Stakeout", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(1, [block({ base: 3, per: 1, of: window })]),
    upgraded: face(1, [block({ base: 4, per: 2, of: window })]),
  },
  {
    id: cardId("paper_trail"), name: "Paper Trail", rarity: "uncommon", archetype: "legwork", type: "attack", symbols: ["lens", "book"],
    base: face(2, [damage({ base: 0, per: 3, of: { count: "windowSize" } })]),
    upgraded: face(2, [damage({ base: 0, per: 4, of: { count: "windowSize" } })]),
  },
  {
    id: cardId("follow_the_trail"), name: "Follow the Trail", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(2, [draw({ base: 0, per: 1, of: window })]),
    upgraded: face(1, [draw({ base: 0, per: 1, of: window })]),
  },
  {
    id: cardId("tip_off"), name: "Tip-Off", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lips", "key"],
    base: face(0, [draw(2), { op: "topdeck", n: 2 }]),
    upgraded: face(0, [draw(3), { op: "topdeck", n: 2 }]),
  },
  {
    id: cardId("dragnet"), name: "Dragnet", rarity: "uncommon", archetype: "legwork", type: "attack", symbols: ["lens"],
    base: face(2, [damage(4, { target: allEnemies }), scry(3)]),
    upgraded: face(2, [damage(6, { target: allEnemies }), scry(4)]),
  },
  {
    id: cardId("long_way_round"), name: "Long Way Round", rarity: "uncommon", archetype: "legwork", type: "habit", symbols: ["book", "wild"],
    base: { ...face(1, []), passives: longWayRound },
    upgraded: { ...face(0, []), passives: longWayRound },
  },
  {
    id: cardId("eyes_open"), name: "Eyes Open", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lips"],
    base: face(1, [scry(3), { op: "if", cond: windowHolds(4), then: [gainEnergy(1)], else: [] }]),
    upgraded: face(1, [scry(4), { op: "if", cond: windowHolds(5), then: [gainEnergy(1)], else: [] }]),
  },
  {
    id: cardId("ahead_of_the_story"), name: "Ahead of the Story", rarity: "rare", archetype: "legwork", type: "habit", symbols: ["lens"],
    base: { ...face(2, []), passives: aheadOfTheStory },
    upgraded: { ...face(1, []), passives: aheadOfTheStory },
  },
  {
    id: cardId("crime_scene"), name: "Crime Scene", rarity: "rare", archetype: "legwork", type: "skill", symbols: ["key", "book"],
    base: face(1, [{ op: "topdeck", n: 5 }, scry(5), draw(5)], ["exhaust"]),
    upgraded: face(0, [{ op: "topdeck", n: 5 }, scry(5), draw(5)], ["exhaust"]),
  },
  {
    id: cardId("case_board"), name: "Case Board", rarity: "rare", archetype: "legwork", type: "habit", symbols: ["lens", "book"],
    base: { ...face(2, []), passives: caseBoard },
    upgraded: { ...face(1, []), passives: caseBoard },
  },
];
