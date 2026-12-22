// Bible part 4 section 4: the 13 Fixer (key) reward cards, in the section's
// table order. Pick the Lock, Inside Man, Grease Palm, Ace in the Hole and
// Master Plan are part 1's samples; Grease Palm's upgrade is part 4's.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): the pairs draw and
// hit more, and On the Payroll is uncommon and costs 1.

import type { CardDef, Count, Effect, HabitFace, Op, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, chosen, damage, draw, drink, face, fill, gainEnergy, ifPaired, perAttacker, shows } from "../dsl.ts";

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

// The doubled pool (plan 2026-12-19, section 4, Fixer): a Habit's own play text (form F5: the Habit is in play first).
const habit = (cost: number, passives: Passives, effect: Effect = []): HabitFace => ({ ...face(cost, effect), passives });
const nextTurn = (...effect: Effect): Effect => [{ op: "delay", effect }];
const raise: Op = { op: "spendLimit", delta: 1, lasts: "turn" };
const hesitate: Op = { op: "changeIntent", target: chosen, to: "hesitate" };
const energy: Count = { count: "energy" };
const connections: Passives = { triggers: [{ on: "cardDrawnPaired", when: null, effect: [damage(3, { target: allEnemies })] }], statics: [] };
const kickback = (...effect: Effect): Passives => ({ triggers: [{ on: "pairedPlayed", when: null, effect: nextTurn(...effect) }], statics: [] });
const onPairedSpend = (...effect: Effect): Passives => ({ triggers: [{ on: "cardSpent", when: { cond: "paired" }, effect }], statics: [] });
const cutMeIn = onPairedSpend(damage(6, { target: allEnemies }));
const exposedAndShaken: Effect = [apply("exposed", 2, allEnemies), apply("shaken", 2, allEnemies)];
const friendsInLowPlaces = onPairedSpend(...exposedAndShaken);
const twoTimer: Passives = { triggers: [{ on: "turnStart", when: null, effect: [{ op: "giveBoth" }] }], statics: [] };

export const fixerCards: readonly CardDef[] = [
  {
    id: cardId("pick_the_lock"), name: "Pick the Lock", rarity: "common", archetype: "fixer", type: "skill", symbols: ["key"],
    base: face(0, [ifPaired([draw(2)], [draw(1)])]),
    upgraded: face(0, [{ op: "thisTurn", rule: "paired" }, ifPaired([draw(2)], [draw(1)])]),
  },
  {
    id: cardId("inside_man"), name: "Inside Man", rarity: "common", archetype: "fixer", type: "skill", symbols: ["lens", "key"],
    base: face(1, [block(7), ifPaired([gainEnergy(1)])]),
    upgraded: shows(["lens", "key", "wild"], face(1, [block(7), ifPaired([gainEnergy(1)])])),
  },
  {
    id: cardId("sleeve_card"), name: "Sleeve Card", rarity: "common", archetype: "fixer", type: "skill", symbols: ["key", "book"],
    base: face(1, [block(perAttacker(5))], ["pocket"]),
    upgraded: face(1, [block({ base: 0, per: 5, of: { count: "blows" } })], ["pocket"]),
  },
  {
    // 2026-12-06, BRIEF 5.10 (scaling, in every deck): the Fixer's first Attack, paid for the Paired hand it holds and then
    // spends. It was a Block card on the "Block plus per X" template (act1-rulings 16-17).
    id: cardId("jimmy"), name: "Jimmy", rarity: "common", archetype: "fixer", type: "attack", symbols: ["wild"],
    // The one tuning's dial (2026-12-08, BRIEF 5.19, the owner: "find the cards that are over-tuned by themselves and make
    // them a little bit less so"): 3 a hit (4 upgraded), loose's, from extra loose's 4 (5): the one common over its
    // rarity's spread in Acts 1 and 2 (robust z +3.0 / +3.8 and +3.4 / +2.9 on HP / damage a turn; notes/one-tuning-design.md 3.1).
    base: face(1, [damage(3, { times: { base: 2, per: 1, of: paired } })]),
    upgraded: face(1, [damage(3, { times: { base: 2, per: 2, of: paired } })]),
  },
  {
    id: cardId("grease_palm"), name: "Grease Palm", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips", "key"],
    base: { ...face(1, [draw(2)]), spent: nextTurn(raise) },
    upgraded: { ...face(1, [draw(2)]), spent: [{ op: "delay", effect: [raise], turns: 3 }] },
  },
  {
    id: cardId("ace_in_the_hole"), name: "Ace in the Hole", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips", "key"],
    base: face(0, [draw({ base: 0, per: 1, of: paired })], ["pocket"]),
    upgraded: face(0, [draw({ base: 1, per: 1, of: paired })], ["pocket"]),
  },
  {
    id: cardId("inside_job"), name: "Inside Job", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["book"],
    base: face(1, [{ op: "giveBoth" }, draw(1)]),
    upgraded: face(1, [{ op: "thisTurn", rule: "both" }, draw(1)], ["exhaust"]),
  },
  {
    id: cardId("under_the_table"), name: "Under the Table", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips"],
    // 2026-12-03 maintainer's ruling on loops: Exhaust, so it declares one fight turn. Repeated, two copies gave
    // 1 energy and 1 card a play and drew each other back for ever.
    base: face(1, [{ op: "spendLimit", delta: -1, lasts: "turn" }, gainEnergy(2), draw(2)], ["exhaust"]),
    upgraded: face(1, [gainEnergy(2), draw(2)], ["exhaust"]),
  },
  {
    id: cardId("rainy_day_fund"), name: "Rainy Day Fund", rarity: "uncommon", archetype: "fixer", type: "habit", symbols: ["key"],
    base: { ...face(1, []), passives: rainyDayFund },
    upgraded: { ...face(0, []), passives: rainyDayFund },
  },
  {
    id: cardId("marked_bill"), name: "Marked Bill", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["key", "wild"],
    base: face(0, [ifPaired([gainEnergy(2)])], ["pocket", "exhaust"]),
    upgraded: face(0, [gainEnergy(2)], ["pocket", "exhaust"]),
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
  // The doubled pool (plan 2026-12-19, section 4, Fixer): 13 more, in the plan's order.
  {
    id: cardId("palm_a_card"), name: "Palm a Card", rarity: "common", archetype: "fixer", type: "skill", symbols: ["lens", "key"],
    base: face(1, [{ op: "topdeck", n: 2 }, draw(3)]),
    upgraded: face(1, [{ op: "topdeck", n: 2 }, draw(3), ifPaired([gainEnergy(1)])]),
  },
  {
    id: cardId("pass_the_hat"), name: "Pass the Hat", rarity: "common", archetype: "fixer", type: "skill", symbols: ["lips", "key"],
    base: face(1, [block({ base: 4, per: 4, of: paired })]),
    upgraded: face(1, [block({ base: 0, per: 4, of: { count: "inHand" } })]),
  },
  {
    // A Fixer card that drinks: cards kept in hand are never marked by Drunk.
    id: cardId("two_fingers"), name: "Two Fingers", rarity: "common", archetype: "fixer", type: "skill", symbols: ["key"],
    base: face(0, [ifPaired([gainEnergy(2), draw(1)], [gainEnergy(1)]), drink()]),
    upgraded: { ...face(0, [ifPaired([gainEnergy(2), draw(1)], [gainEnergy(1)]), drink()]), spent: nextTurn(gainEnergy(1)) },
  },
  {
    // The fourth and last Pocket place (lint 9). Form F0: a hit aimed at an enemy that is gone lands on the next one.
    id: cardId("blackjack"), name: "Blackjack", rarity: "common", archetype: "fixer", type: "attack", symbols: ["boot", "key"],
    base: face(1, [ifPaired([damage(5, { times: 3 })], [damage(5)])], ["pocket"]),
    upgraded: face(1, [ifPaired([damage(7, { times: 3 })], [damage(7)])], ["pocket"]),
  },
  {
    // The Fixer's second power (economy.powers).
    id: cardId("connections"), name: "Connections", rarity: "uncommon", archetype: "fixer", type: "habit", symbols: ["wild"],
    base: habit(1, connections),
    upgraded: habit(1, { triggers: connections.triggers, statics: [{ mod: "drawPerTurn", delta: 1 }] }),
  },
  {
    id: cardId("kickback"), name: "Kickback", rarity: "uncommon", archetype: "fixer", type: "habit", symbols: ["key"],
    base: habit(1, kickback(gainEnergy(1))),
    upgraded: habit(1, kickback(gainEnergy(1), draw(1))),
  },
  {
    id: cardId("cut_me_in"), name: "Cut Me In", rarity: "uncommon", archetype: "fixer", type: "habit", symbols: ["lips", "key"],
    base: habit(1, cutMeIn),
    upgraded: habit(1, cutMeIn, [damage(6, { target: allEnemies })]),
  },
  {
    // T2: a Hesitate Exhausts on both faces.
    id: cardId("hush_money"), name: "Hush Money", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips", "key"],
    base: face(1, [block(9), ifPaired([hesitate])], ["exhaust"]),
    upgraded: face(1, [block(9), ifPaired([hesitate, apply("exposed", 2)])], ["exhaust"]),
  },
  {
    // Form F0: every hit lands while an enemy stands. No energy back on either face (lint 12, beside Pick the Lock).
    id: cardId("spare_no_expense"), name: "Spare No Expense", rarity: "uncommon", archetype: "fixer", type: "attack", symbols: ["boot", "key"],
    base: face(0, [damage(3, { times: { base: 0, per: 1, of: energy } })]),
    upgraded: face(0, [damage(3, { times: { base: 1, per: 1, of: energy } })]),
  },
  {
    id: cardId("dot_the_is"), name: "Dot the I's", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["key", "book"],
    base: face(1, [draw(1), ifPaired([fill(1)])], ["exhaust"]),
    upgraded: face(1, [draw(1), ifPaired([fill(1)])]),
  },
  {
    id: cardId("payday"), name: "Payday", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["wild"],
    base: face(0, [gainEnergy({ base: 0, per: 1, of: paired })], ["exhaust"]),
    upgraded: face(0, [draw(2), gainEnergy({ base: 0, per: 1, of: paired })], ["exhaust"]),
  },
  {
    id: cardId("friends_in_low_places"), name: "Friends in Low Places", rarity: "rare", archetype: "fixer", type: "habit", symbols: ["lips", "key"],
    base: habit(2, friendsInLowPlaces),
    upgraded: habit(2, friendsInLowPlaces, exposedAndShaken),
  },
  {
    // T3: one of the seven pinned sources of a spend that lasts past the turn, at the premium rarity.
    id: cardId("two_timer"), name: "Two-Timer", rarity: "rare", archetype: "fixer", type: "habit", symbols: ["key", "book"],
    base: habit(2, twoTimer),
    upgraded: habit(2, twoTimer, [{ op: "giveBoth" }]),
  },
];
