// Bible part 4 section 5: the 13 Scholar (book) reward cards, in the section's
// table order. Cross-Reference, Deduce and Eureka are part 1's samples.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): the case's progress
// and the burned cards become damage; Airtight Case is uncommon, and Throw the Book at Him's upgrade no longer
// Exhausts.

import type { CardDef, Condition, Count, Effect, HabitFace, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, damage, draw, drink, face, fill, gainEnergy, shows } from "../dsl.ts";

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
// Each of the five symbols counts for one more the first time you pitch it in a case, whatever the case asks for: it
// wants a pitch you would not have made. The upgraded one pays Grit with it.
const method = (...more: Effect): Passives => ({ triggers: [{ on: "symbolSpent", when: null, effect: [fill(1), ...more] }], statics: [] });

const nextTurn = (...effect: Effect): Effect => [{ op: "delay", effect }];

// The doubled pool (plan 2026-12-19, section 4, Scholar): a Habit's own play text (form F5: the Habit is in play first,
// so an upgraded face's own Fill sets off its own "Whenever a step fills").
const habit = (cost: number, passives: Passives, effect: Effect = []): HabitFace => ({ ...face(cost, effect), passives });
const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
const ifThen = (cond: Condition, ...then: Effect): Effect => [{ op: "if", cond, then, else: [] }];
const filled: Count = { count: "filledSteps" };
const inHand: Count = { count: "differentSymbols", in: "hand" };
const perOther = (per: number) => ({ base: 0, per, of: otherCards });
const onHunch = (...effect: Effect): Passives => ({ triggers: [{ on: "hunch", when: null, effect }], statics: [] });
const bigPicture = (times: number) => onHunch(damage(10, { times, target: allEnemies }));
const stepsLeft: Count = { count: "stepsLeft" };
const privateCollection = (per: number, of: Count): Passives => ({ triggers: [{ on: "turnEnd", when: null, effect: [block({ base: 0, per, of })] }], statics: [] });
const closingArgument: Passives = { triggers: [{ on: "playerStepFilled", optional: false, when: null, effect: [damage(14, { target: allEnemies })] }], statics: [] };

export const scholarCards: readonly CardDef[] = [
  {
    id: cardId("cross_reference"), name: "Cross-Reference", rarity: "common", archetype: "scholar", type: "skill", symbols: ["lens", "key", "book"],
    base: face(1, [{ op: "drawUntil", symbols: 4 }]),
    upgraded: face(1, [draw(1), { op: "drawUntil", symbols: 4 }]),
  },
  {
    id: cardId("deduce"), name: "Deduce", rarity: "common", archetype: "scholar", type: "skill", symbols: ["book"],
    base: face(1, [{ op: "hunch" }]),
    upgraded: face(1, [{ op: "hunch" }, draw(1)]),
  },
  {
    id: cardId("index_cards"), name: "That Was Close", rarity: "common", archetype: "scholar", type: "skill", symbols: ["boot", "lips", "book"],
    base: { ...face(1, [block(6)]), spent: [block({ base: 0, per: 2, of: { count: "filledSteps" } })] },
    upgraded: shows(["boot", "key", "lips", "book"], { ...face(1, [block(8)]), spent: [block({ base: 0, per: 2, of: filled })] }),
  },
  {
    id: cardId("make_the_connection"), name: "Make the Connection", rarity: "common", archetype: "scholar", type: "skill", symbols: ["lips"],
    base: face(1, [draw({ base: 1, per: 1, of: { count: "filledSteps" } })]),
    upgraded: face(1, [draw({ base: 1, per: 1, of: filled }), ...ifThen(atLeast(filled, 2), { op: "hunch" })]),
  },
  {
    id: cardId("lateral_thinking"), name: "Lateral Thinking", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["book", "wild"],
    base: face(1, [draw(2), { op: "if", cond: { cond: "compare", of: otherCards, atLeast: 4 }, then: [gainEnergy(1)], else: [] }], ["onceATurn"]),
    upgraded: face(1, [draw(2), ...ifThen(atLeast(otherCards, 4), gainEnergy(1), { op: "spendLimit", delta: 1, lasts: "turn" })], ["onceATurn"]),
  },
  {
    id: cardId("process_of_elimination"), name: "Process of Elimination", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["lens", "book"],
    base: face(1, [{ op: "exhaustFromHand", n: 2 }, draw(2)]),
    upgraded: face(1, [{ op: "exhaustFromHand", n: 2 }, draw({ base: 0, per: 1, of: exhausted })]),
  },
  {
    id: cardId("train_of_thought"), name: "Train of Thought", rarity: "uncommon", archetype: "scholar", type: "habit", symbols: ["book"],
    base: { ...face(1, []), passives: { triggers: [{ on: "hunch", when: null, effect: nextTurn(gainEnergy(1), draw(1)) }], statics: [] } },
    upgraded: { ...face(0, []), passives: { triggers: [{ on: "hunch", when: null, effect: nextTurn(gainEnergy(1), draw(1)) }], statics: [] } },
  },
  {
    id: cardId("loose_thread"), name: "Loose Thread", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["boot", "lips", "key"],
    base: { ...face(1, [draw(1)]), spent: nextTurn(draw(2)) },
    upgraded: { ...face(0, [draw(1)], ["onceATurn"]), spent: nextTurn(draw(2)) },
  },
  {
    id: cardId("method"), name: "Method", rarity: "uncommon", archetype: "scholar", type: "habit", symbols: ["wild"],
    base: { ...face(1, []), passives: method() },
    upgraded: { ...face(1, []), passives: method({ op: "gainGrit", n: 1 }) },
  },
  {
    // 2026-12-06, BRIEF 5.8 ("what would be my option for doing a big chunk of damage very quickly?"): Spire's Fiend
    // Fire in the scholar's voice, in Elementary's slot (merged into Hit Him with Everything, act1-rulings 16-17). Exhausted cards come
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
  // The doubled pool (plan 2026-12-19, section 4, Scholar): 13 more, in the plan's order.
  {
    // A plain common with three symbols, most of a Hunch spent. Upgraded the next card played has Both (S9).
    id: cardId("shorthand"), name: "Shorthand", rarity: "common", archetype: "scholar", type: "skill", symbols: ["boot", "key", "book"],
    base: face(1, [block(5), draw(1)]),
    upgraded: face(1, [block(5), draw(1), { op: "giveBoth" }]),
  },
  {
    id: cardId("weed_out"), name: "Weed Out", rarity: "common", archetype: "scholar", type: "skill", symbols: ["wild"],
    base: face(1, [{ op: "exhaustFromHand", n: 1 }, block({ base: 4, per: 2, of: exhausted })]),
    upgraded: face(0, [{ op: "exhaustFromHand", n: 1 }, block({ base: 4, per: 2, of: exhausted })]),
  },
  {
    // Form F0: the second part lands on the next enemy if the first took the target down.
    id: cardId("by_the_book"), name: "Unfinished Business", rarity: "common", archetype: "scholar", type: "attack", symbols: ["boot", "lens", "book"],
    base: face(1, [damage(4, { times: { base: 0, per: 1, of: stepsLeft } })]),
    upgraded: face(1, [damage(4, { times: { base: 0, per: 1, of: stepsLeft } }), ...ifThen({ cond: "compare", of: stepsLeft, atMost: 1 }, fill(2))]),
  },
  {
    id: cardId("see_through_him"), name: "Anything Goes", rarity: "common", archetype: "scholar", type: "skill", symbols: ["lips", "key", "book"],
    // Your three-symbol cards fit whatever the case asks for this turn, at the price of the Hunch they would have been.
    base: face(1, [{ op: "thisTurn", rule: "wild" }]),
    upgraded: face(1, [{ op: "thisTurn", rule: "wild" }, { op: "spendLimit", delta: 1, lasts: "turn" }]),
  },
  {
    // The Scholar's second power (economy.powers). The upgrade's "Draw 1 card." is not the plan's: with only "twice",
    // lint 13 found no state that tells the faces apart (no Hunch comes between the Habit landing and the turn's end
    // with nothing spent). The draw finds a symbol toward this turn's Hunch.
    id: cardId("the_big_picture"), name: "The Big Picture", rarity: "uncommon", archetype: "scholar", type: "habit", symbols: ["book"],
    base: habit(1, bigPicture(1), [{ op: "hunch" }]),
    upgraded: habit(1, bigPicture(2), [{ op: "hunch" }]),
  },
  {
    // One hit to each enemy, its number grown by the hand's spread, so Grit and Exposed count once on each.
    id: cardId("public_record"), name: "Public Record", rarity: "uncommon", archetype: "scholar", type: "attack", symbols: ["book"],
    base: face(2, [damage({ base: 0, per: 6, of: inHand }, { target: allEnemies })]),
    upgraded: face(2, [apply("exposed", 1, allEnemies), damage({ base: 0, per: 6, of: inHand }, { target: allEnemies })]),
  },
  {
    id: cardId("breakthrough"), name: "Breakthrough", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["lens"],
    base: face(1, [gainEnergy({ base: 0, per: 1, of: filled })], ["exhaust"]),
    upgraded: face(1, [fill(1), gainEnergy({ base: 0, per: 1, of: filled })], ["exhaust"]),
  },
  {
    id: cardId("blue_pencil"), name: "Blue Pencil", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["book"],
    base: face(1, [{ op: "exhaustFromHand", n: 2 }, ...ifThen(atLeast(exhausted, 4), fill(1))]),
    upgraded: face(1, [{ op: "exhaustFromHand", n: 2 }, fill({ base: 0, per: 1, of: { count: "exhausted", in: "turn" } })]),
  },
  {
    // The Scholar's Drink card: three symbols, so spent it is most of a Hunch and adds no Drunk.
    id: cardId("midnight_oil"), name: "Midnight Oil", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["lens", "lips", "book"],
    base: face(0, [...nextTurn(draw(2)), drink(1)]),
    upgraded: face(0, [...nextTurn(draw(2), gainEnergy(1)), drink(1)]),
  },
  {
    id: cardId("jack_of_all_trades"), name: "Jack of All Trades", rarity: "uncommon", archetype: "scholar", type: "skill", symbols: ["book", "wild"],
    base: face(0, [gainEnergy(perOther(1))], ["exhaust"]),
    upgraded: { ...face(0, [gainEnergy(perOther(1))], ["exhaust"]), spent: nextTurn(gainEnergy(1)) },
  },
  {
    id: cardId("private_collection"), name: "Private Collection", rarity: "uncommon", archetype: "scholar", type: "habit", symbols: ["book", "wild"],
    base: habit(1, privateCollection(2, filled)),
    upgraded: habit(1, privateCollection(1, { count: "symbolsOnCase" })),
  },
  {
    // Upgraded its own Fill is a step filling, and the Habit is in play to hear it (F5).
    id: cardId("closing_argument"), name: "Closing Argument", rarity: "rare", archetype: "scholar", type: "habit", symbols: ["boot", "book"],
    base: habit(1, closingArgument),
    upgraded: habit(1, closingArgument, [fill(1)]),
  },
  {
    id: cardId("the_whole_story"), name: "The Whole Story", rarity: "rare", archetype: "scholar", type: "skill", symbols: ["boot", "key", "book"],
    base: face(2, [draw(3), ...ifThen(atLeast(otherCards, 4), fill(3))], ["exhaust"]),
    upgraded: face(2, [draw(3), ...ifThen(atLeast(otherCards, 4), fill(3))]),
  },
];
