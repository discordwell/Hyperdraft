// Bible part 4 section 4: the 13 Fixer (key) reward cards, in the section's
// table order. Pick the Lock, Inside Man, Grease Palm, Ace in the Hole and
// Master Plan are part 1's samples; Grease Palm's upgrade is part 4's.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): the pairs draw and
// hit more, and On the Payroll is uncommon and costs 1.

import type { CardDef, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { block, damage, draw, face, gainEnergy, ifPaired } from "../dsl.ts";

const rainyDayFund: Passives = {
  triggers: [{ on: "turnEnd", when: null, effect: [block({ base: 0, per: 3, of: { count: "energy" } })] }],
  statics: [],
};
// 2026-12-06, BRIEF 5.10 (a power that spikes in every deck): the Fixer's Demon Form pays in cards for the pairs it
// holds, every turn (rule 169: a card a start-of-turn effect draws never misses). In Double Dealing's rare slot (0 of 46
// offers). As energy (the spikes design) it did little: the hand, not the energy, runs out first (the multiply design).
const onThePayroll: Passives = { triggers: [{ on: "turnStart", when: null, effect: [draw({ base: 0, per: 1, of: { count: "pairedInHand" } })] }], statics: [] };
const paired = { count: "pairedInHand" } as const;
const theFixIsIn: Passives = { triggers: [], statics: [{ mod: "endOfTurnKeep", which: "paired", to: "hand" }] };

export const fixerCards: readonly CardDef[] = [
  {
    id: cardId("pick_the_lock"), name: "Pick the Lock", rarity: "common", archetype: "fixer", type: "skill", symbols: ["key"],
    base: face(0, [ifPaired([draw(2)], [draw(1)])]),
    upgraded: face(0, [ifPaired([draw(3)], [draw(2)])]),
  },
  {
    id: cardId("inside_man"), name: "Inside Man", rarity: "common", archetype: "fixer", type: "skill", symbols: ["lens", "key"],
    base: face(1, [block(7), ifPaired([gainEnergy(1)])]),
    upgraded: face(1, [block(10), ifPaired([gainEnergy(1)])]),
  },
  {
    id: cardId("sleeve_card"), name: "Sleeve Card", rarity: "common", archetype: "fixer", type: "skill", symbols: ["key", "book"],
    base: face(1, [ifPaired([block(8)], [block(5)])], ["pocket"]),
    upgraded: face(1, [ifPaired([block(11)], [block(7)])], ["pocket"]),
  },
  {
    // 2026-12-06, BRIEF 5.10 (scaling, in every deck): the Fixer's first Attack, paid for the Paired hand it holds and then
    // spends. It was a Block card on the "Block plus per X" template (act1-rulings 16-17).
    id: cardId("jimmy"), name: "Jimmy", rarity: "common", archetype: "fixer", type: "attack", symbols: ["wild"],
    // The one tuning's dial (2026-12-08, BRIEF 5.19, the owner: "find the cards that are over-tuned by themselves and make
    // them a little bit less so"): 3 a hit (4 upgraded), loose's, from extra loose's 4 (5): the one common over its
    // rarity's spread in Acts 1 and 2 (robust z +3.0 / +3.8 and +3.4 / +2.9 on HP / damage a turn; notes/one-tuning-design.md 3.1).
    base: face(1, [damage(3, { times: { base: 2, per: 1, of: paired } })]),
    upgraded: face(1, [damage(4, { times: { base: 2, per: 1, of: paired } })]),
  },
  {
    id: cardId("grease_palm"), name: "Grease Palm", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips", "key"],
    base: face(1, [{ op: "spendLimit", delta: 1, lasts: "turn" }, draw(1)]),
    upgraded: face(1, [{ op: "spendLimit", delta: 1, lasts: "turn" }, draw(2)]),
  },
  {
    id: cardId("ace_in_the_hole"), name: "Ace in the Hole", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips", "key"],
    base: face(0, [ifPaired([draw(2)])], ["pocket"]),
    upgraded: face(0, [ifPaired([draw(3)])], ["pocket"]),
  },
  {
    id: cardId("inside_job"), name: "Inside Job", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["book"],
    base: face(1, [{ op: "giveBoth" }, draw(1)]),
    upgraded: face(1, [{ op: "giveBoth" }, draw(2)]),
  },
  {
    id: cardId("under_the_table"), name: "Under the Table", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips"],
    // 2026-12-03 maintainer's ruling on loops: Exhaust, so it declares one fight turn. Repeated, two copies gave
    // 1 energy and 1 card a play and drew each other back for ever.
    base: face(1, [{ op: "spendLimit", delta: -1, lasts: "turn" }, gainEnergy(2), draw(2)], ["exhaust"]),
    upgraded: face(1, [{ op: "spendLimit", delta: -1, lasts: "turn" }, gainEnergy(2), draw(3)], ["exhaust"]),
  },
  {
    id: cardId("rainy_day_fund"), name: "Rainy Day Fund", rarity: "uncommon", archetype: "fixer", type: "habit", symbols: ["key"],
    base: { ...face(1, []), passives: rainyDayFund },
    upgraded: { ...face(0, []), passives: rainyDayFund },
  },
  {
    id: cardId("marked_bill"), name: "Marked Bill", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["key", "wild"],
    base: { ...face(0, [ifPaired([gainEnergy(1)])], ["pocket", "exhaust"]), spent: [{ op: "delay", effect: [draw(1)] }] },
    upgraded: { ...face(0, [ifPaired([gainEnergy(2)])], ["pocket", "exhaust"]), spent: [{ op: "delay", effect: [draw(1)] }] },
  },
  {
    id: cardId("master_plan"), name: "Master Plan", rarity: "rare", archetype: "fixer", type: "habit", symbols: ["key", "key"],
    base: { ...face(2, []), passives: { triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] } },
    upgraded: { ...face(1, []), passives: { triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] } },
  },
  {
    id: cardId("on_the_payroll"), name: "On the Payroll", rarity: "uncommon", archetype: "fixer", type: "habit", symbols: ["key"],
    base: { ...face(1, []), passives: onThePayroll },
    upgraded: { ...face(0, []), passives: onThePayroll },
  },
  {
    id: cardId("the_fix_is_in"), name: "The Fix Is In", rarity: "rare", archetype: "fixer", type: "habit", symbols: ["lips", "book"],
    base: { ...face(2, []), passives: theFixIsIn },
    upgraded: { ...face(1, []), passives: theFixIsIn },
  },
];
