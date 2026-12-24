// Cards no run is offered any more (Content.notOffered). They stay in the pack because a run saved while they were offered
// may hold one, and goes on only where the pack can still show and play it.

import type { CardDef, Condition, Count, Effect, HabitFace, Op, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { apply, block, chosen, damage, draw, drink, face, fill, gainEnergy, player, scry } from "../dsl.ts";

/** Only as the first card of a turn. */
const opener = (...effect: Effect): Op => ({ op: "if", cond: { cond: "compare", of: { count: "playedThisTurn" }, atMost: 0 }, then: effect, else: [] });

const energy: Count = { count: "energy" };
const window: Count = { count: "windowSize" };
const drinksPlayed: Count = { count: "playedThisTurn", only: "drink" };
const habit = (cost: number, passives: Passives, effect: Effect = []): HabitFace => ({ ...face(cost, effect), passives });
const nextTurn = (...effect: Effect): Effect => [{ op: "delay", effect }];
const ifWindow = (n: number, then: Effect): Effect => [{ op: "if", cond: { cond: "compare", of: window, atLeast: n }, then, else: [] }];
const shakenEnough: Condition = { cond: "compare", of: { count: "statusStacks", status: "shaken", target: chosen }, atLeast: 4 };
const sameTimeTomorrow = { mod: "endOfTurnKeep", which: "all", to: "drawTop" } as const;
const hunchBonus: Passives = { triggers: [], statics: [{ mod: "hunchBonus", n: 1 }] };
const doubleEntry: Passives = { triggers: [{ on: "cardSpent", when: { cond: "paired" }, effect: [fill(1)] }], statics: [] };

export const laidAsideCards: readonly CardDef[] = [
  {
    id: cardId("kidney_punch"), name: "Kidney Punch", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "lens"],
    base: face(1, [damage(6), opener(damage(6))]),
    upgraded: face(1, [damage(6), opener(damage(6), apply("exposed", 2))]),
  },
  {
    id: cardId("under_the_table"), name: "Under the Table", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips"],
    // 2026-12-03 maintainer's ruling on loops: Exhaust, so it declares one fight turn. Repeated, two copies gave
    // 1 energy and 1 card a play and drew each other back for ever.
    base: face(1, [{ op: "spendLimit", delta: -1, lasts: "turn" }, gainEnergy(2), draw(2)], ["exhaust"]),
    upgraded: face(1, [gainEnergy(2), draw(2)], ["exhaust"]),
  },
  {
    // Form F0: every hit lands while an enemy stands. No energy back on either face (lint 12, beside Pick the Lock).
    id: cardId("spare_no_expense"), name: "Spare No Expense", rarity: "uncommon", archetype: "fixer", type: "attack", symbols: ["boot", "key"],
    base: face(0, [damage(3, { times: { base: 0, per: 1, of: energy } })]),
    upgraded: face(0, [damage(3, { times: { base: 1, per: 1, of: energy } })]),
  },
  {
    id: cardId("red_eye"), name: "Red Eye", rarity: "common", archetype: "drink", type: "skill", symbols: ["lens"],
    base: face(0, [apply("exposed", 1, player), draw(2), drink()]),
    upgraded: face(0, [draw(2), drink()]),
  },
  {
    id: cardId("last_call"), name: "Last Call", rarity: "uncommon", archetype: "drink", type: "skill", symbols: ["wild"],
    base: face(0, [gainEnergy({ base: 1, per: 1, of: drinksPlayed }), drink()], ["exhaust"]),
    upgraded: face(0, [gainEnergy({ base: 1, per: 1, of: drinksPlayed }), drink()]),
  },
  {
    id: cardId("stakeout"), name: "Stakeout", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(1, [block({ base: 4, per: 2, of: window })]),
    upgraded: face(1, [scry(3), block({ base: 4, per: 2, of: window })]),
  },
  {
    id: cardId("plant_a_tail"), name: "Plant a Tail", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens", "key"],
    base: face(1, [scry(2), ...nextTurn(draw(2))]),
    upgraded: { ...face(1, [scry(2), ...nextTurn(draw(2))]), spent: nextTurn(draw(1)) },
  },
  {
    id: cardId("sweat_him"), name: "Sweat Him", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(1, [apply("shaken", 2), { op: "if", cond: shakenEnough, then: [fill(2)], else: [] }]),
    upgraded: face(1, [apply("shaken", 2), fill({ base: 0, per: 1, of: { count: "statusStacks", status: "shaken", target: chosen, every: 2 } })]),
  },
  {
    // T2: a Hesitate Exhausts on both faces.
    id: cardId("read_his_moves"), name: "Read His Moves", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lips", "book"],
    base: face(1, [scry(3), ...ifWindow(3, [{ op: "changeIntent", target: chosen, to: "hesitate" }])], ["exhaust"]),
    upgraded: face(1, [scry(3), ...ifWindow(3, [{ op: "changeIntent", target: chosen, to: "hesitate" }, apply("shaken", 3)])], ["exhaust"]),
  },
  {
    id: cardId("same_time_tomorrow"), name: "Same Time Tomorrow", rarity: "rare", archetype: "legwork", type: "habit", symbols: ["lens"],
    base: habit(2, { triggers: [], statics: [sameTimeTomorrow] }),
    upgraded: habit(2, { triggers: [], statics: [sameTimeTomorrow, { mod: "drawPerTurn", delta: 1 }] }),
  },
  {
    // A Habit is in play first, so its own Fill lands with it listening.
    id: cardId("double_entry"), name: "Double Entry", rarity: "rare", archetype: "bridge", type: "habit", symbols: ["key", "book"],
    base: habit(2, doubleEntry),
    upgraded: habit(2, doubleEntry, [fill(1)]),
  },
  {
    id: cardId("eureka"), name: "Eureka", rarity: "rare", archetype: "scholar", type: "habit", symbols: ["book", "book"],
    base: habit(1, hunchBonus),
    upgraded: habit(0, hunchBonus),
  },
];
