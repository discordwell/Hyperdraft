// Bible part 4 section 1: the Bruiser reward cards. The section's four samples
// (Flurry, Haymaker, Knuckle Up, Dutch Courage) live in rewards.ts.

import type { Amount, CardDef, Count, Effect, HabitFace, Op, Trigger } from "@yard/core";
import { cardId } from "@yard/core";
import { apply, block, chosen, damage, draw, face, fill, gainEnergy, player } from "../dsl.ts";

const grit: Count = { count: "statusStacks", status: "grit", target: player };
const perGrit = (per: number, base = 0): Amount => ({ base, per, of: grit });
const gainGrit = (n: Amount): Op => ({ op: "gainGrit", n });
const ifDefeated = (then: Effect): Op => ({ op: "if", cond: { cond: "targetDefeated" }, then, else: [] });

/** Deal `amount` once for each card you played this turn (V2, V10). */
const combination = (amount: number): Op => ({ op: "damage", amount, times: { base: 0, per: 1, of: { count: "playedThisTurn" } }, target: chosen });

const habit = (cost: number, trigger: Trigger): HabitFace => ({ ...face(cost, []), passives: { triggers: [trigger], statics: [] } });

const meanDrunk: Trigger = { on: "drinkPlayed", when: null, effect: [gainGrit(1)] };
const badTemper: Trigger = { on: "statusApplied", to: "player", by: "enemy", when: null, effect: [gainGrit(1)] };
const backAlley: Trigger = { on: "enemyDefeated", when: null, effect: [gainEnergy(1), draw(1)] };

export const bruiserCards: readonly CardDef[] = [
  {
    id: cardId("spit_on_your_hands"), name: "Spit on Your Hands", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "key"],
    base: { ...face(1, [damage(5)]), spent: [gainGrit(1)] },
    upgraded: { ...face(1, [damage(8)]), spent: [gainGrit(1)] },
  },
  {
    id: cardId("sucker_punch"), name: "Sucker Punch", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "lens"],
    base: face(1, [apply("exposed", 1), damage(3, { times: 2 })]),
    upgraded: face(1, [apply("exposed", 2), damage(3, { times: 2 })]),
  },
  {
    id: cardId("combination"), name: "Combination", rarity: "uncommon", archetype: "bruiser", type: "attack", symbols: ["boot"],
    base: face(1, [combination(4)]),
    upgraded: face(1, [combination(5)]),
  },
  {
    id: cardId("iron_jaw"), name: "Iron Jaw", rarity: "uncommon", archetype: "bruiser", type: "skill", symbols: ["key"],
    base: face(1, [block(perGrit(2, 4))]),
    upgraded: face(1, [block(perGrit(3, 6))]),
  },
  {
    id: cardId("mean_drunk"), name: "Mean Drunk", rarity: "uncommon", archetype: "bruiser", type: "habit", symbols: ["lips"],
    base: habit(1, meanDrunk),
    upgraded: habit(0, meanDrunk),
  },
  {
    id: cardId("low_blow"), name: "Low Blow", rarity: "uncommon", archetype: "bruiser", type: "attack", symbols: ["lens", "lips"],
    base: face(1, [damage(4), apply("exposed", perGrit(1))]),
    upgraded: face(1, [damage(7), apply("exposed", perGrit(1))]),
  },
  {
    id: cardId("throw_him_out"), name: "Throw Him Out", rarity: "uncommon", archetype: "bruiser", type: "attack", symbols: ["boot", "wild"],
    base: face(2, [damage(12), ifDefeated([fill(1)])]),
    upgraded: face(2, [damage(16), ifDefeated([fill(2)])]),
  },
  {
    id: cardId("bad_temper"), name: "Bad Temper", rarity: "rare", archetype: "bruiser", type: "habit", symbols: ["boot", "key"],
    base: habit(1, badTemper),
    upgraded: habit(0, badTemper),
  },
  {
    id: cardId("back_alley_rules"), name: "Back Alley Rules", rarity: "rare", archetype: "bruiser", type: "habit", symbols: ["book"],
    base: habit(1, backAlley),
    upgraded: habit(0, backAlley),
  },
];
