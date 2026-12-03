// Bible part 4 section 3: the Grifter reward cards. The section's four samples
// (Bluff, Mark, Every Angle, Con Artist) live in rewards.ts.

import type { Amount, CardDef, Count, Effect, HabitFace, Op, StaticMod } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, chosen, damage, face, fill } from "../dsl.ts";

const shakenOnTarget: Count = { count: "statusStacks", status: "shaken", target: chosen };
const perShaken = (per: number, base: number): Amount => ({ base, per, of: shakenOnTarget });
const ifShakenAtLeast = (n: number, then: Effect): Op => ({ op: "if", cond: { cond: "compare", of: shakenOnTarget, atLeast: n }, then, else: [] });
const meter = (n: number): Op => ({ op: "meter", n });
const freezeAll: Op = { op: "changeIntent", target: allEnemies, to: "hesitate" };

const statics = (cost: number, ...mods: StaticMod[]): HabitFace => ({ ...face(cost, []), passives: { triggers: [], statics: mods } });

export const grifterCards: readonly CardDef[] = [
  {
    id: cardId("get_under_his_skin"), name: "Get Under His Skin", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips"],
    base: face(1, [apply("exposed", 2), apply("shaken", 1)]),
    upgraded: face(1, [apply("exposed", 3), apply("shaken", 2)]),
  },
  {
    id: cardId("cheap_shot"), name: "Cheap Shot", rarity: "common", archetype: "grifter", type: "attack", symbols: ["boot", "wild"],
    base: face(1, [damage(5), apply("bleeding", 2)]),
    upgraded: face(1, [damage(7), apply("bleeding", 3)]),
  },
  {
    id: cardId("talk_him_down"), name: "Talk Him Down", rarity: "common", archetype: "grifter", type: "skill", symbols: ["key"],
    base: face(1, [apply("shaken", 1), block(perShaken(2, 2))]),
    upgraded: face(1, [apply("shaken", 2), block(perShaken(2, 2))]),
  },
  {
    id: cardId("cold_feet"), name: "Cold Feet", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["book"],
    base: face(1, [meter(2), apply("shaken", 2, allEnemies)]),
    upgraded: face(1, [meter(3), apply("shaken", 2, allEnemies)]),
  },
  {
    id: cardId("twist_the_knife"), name: "Twist the Knife", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["boot"],
    base: face(1, [apply("shaken", 2), ifShakenAtLeast(4, [fill(1)])]),
    upgraded: face(1, [apply("shaken", 3), ifShakenAtLeast(4, [fill(1)])]),
  },
  {
    id: cardId("mutual_friend"), name: "Mutual Friend", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["book"],
    base: face(1, [apply("exposed", 1), apply("shaken", 1), apply("bleeding", 1)]),
    upgraded: face(1, [apply("exposed", 2), apply("shaken", 2), apply("bleeding", 2)]),
  },
  {
    id: cardId("loose_lips"), name: "Loose Lips", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["wild"],
    base: face(0, [apply("shaken", 1, allEnemies)]),
    upgraded: face(0, [apply("shaken", 2, allEnemies)]),
  },
  {
    id: cardId("the_long_con"), name: "The Long Con", rarity: "rare", archetype: "grifter", type: "habit", symbols: ["lips", "key"],
    base: statics(2, { mod: "enemyStatusesStay" }),
    upgraded: statics(1, { mod: "enemyStatusesStay" }),
  },
  {
    id: cardId("everybody_freeze"), name: "Everybody Freeze", rarity: "rare", archetype: "grifter", type: "skill", symbols: ["lips", "book"],
    base: face(1, [freezeAll], ["exhaust"]),
    upgraded: face(0, [freezeAll], ["exhaust"]),
  },
];
