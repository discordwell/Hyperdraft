// Bible part 4 section 1: the 13 Bruiser (boot) reward cards, in the section's
// table order. Flurry, Haymaker, Knuckle Up and Dutch Courage are part 1's
// samples.

import type { Amount, CardDef, Count, Effect, HabitFace, Op, Trigger } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, chosen, damage, draw, face, fill, gainEnergy, player } from "../dsl.ts";

const grit: Count = { count: "statusStacks", status: "grit", target: player };
const perGrit = (per: number, base = 0): Amount => ({ base, per, of: grit });
const gainGrit = (n: Amount): Op => ({ op: "gainGrit", n });
const ifDefeated = (then: Effect): Op => ({ op: "if", cond: { cond: "targetDefeated" }, then, else: [] });

/** Deal `amount` once for each card you played this turn (V2, V10). */
const combination = (amount: number): Op => ({ op: "damage", amount, times: { base: 0, per: 1, of: { count: "playedThisTurn" } }, target: chosen });

const habit = (cost: number, trigger: Trigger): HabitFace => ({ ...face(cost, []), passives: { triggers: [trigger], statics: [] } });

// 2026-12-06, BRIEF 5.10 (the owner: "Why not just let Mean Drunk scale indefinitely? ... games are meant to feel like
// you're breaking the game a little bit"): no cap kept only for safety. Grit ends with the encounter (rule 97), so
// growing it farms nothing; Mean Drunk's old stop at 4 Grit (ruling 13) is gone, and each drink still pays its bill.
const meanDrunk: Trigger = { on: "drinkPlayed", when: null, effect: [gainGrit(1)] };
// 2026-12-06, BRIEF 5.10 ("Each of the five decks gets at least one power that spikes, on Demon Form's shape"): Bad
// Temper is the Bruiser's Demon Form, a temper that gets worse every round. Its old trigger (Grit when an enemy put a
// status on you, stopping at 5) fired in 1 fight of 4,800 (tune-damage-census).
const badTemper = (n: number): Trigger => ({ on: "turnStart", when: null, effect: [gainGrit(n)] });
const backAlley: Trigger = { on: "enemyDefeated", when: null, effect: [gainEnergy(1), draw(1)] };

export const bruiserCards: readonly CardDef[] = [
  {
    id: cardId("flurry"), name: "Flurry", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "key"],
    base: face(1, [damage(3, { times: 3 })]),
    upgraded: face(1, [damage(4, { times: 3 })]),
  },
  {
    id: cardId("haymaker"), name: "Haymaker", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot"],
    // 2026-12-06, BRIEF 5.10 (scaling that multiplies): Spire's Heavy Blade, Grit counted three times (five upgraded) with
    // rule 65's own; spent it banks the Grit the next one counts, Spit on Your Hands' model. Flat 15 was the census's
    // first damage dead end.
    base: { ...face(2, [damage(perGrit(2, 15))]), spent: [gainGrit(1)] },
    upgraded: { ...face(2, [damage(perGrit(4, 20))]), spent: [gainGrit(1)] },
  },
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
    id: cardId("knuckle_up"), name: "Knuckle Up", rarity: "uncommon", archetype: "bruiser", type: "skill", symbols: ["boot"],
    base: face(1, [{ op: "gainGrit", n: 2 }], ["exhaust"]),
    upgraded: face(1, [{ op: "gainGrit", n: 3 }], ["exhaust"]),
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
    // 2026-12-06, BRIEF 5.10 (crowds stay, and a big turn): the kill that clears the room brings the next wave in just
    // in (rules 54, 180), and the splash lands on them as they come (rule 68). Fill 1 on both faces: the upgrade's
    // second Fill became the bigger splash.
    base: face(2, [damage(12), ifDefeated([damage(8, { target: allEnemies }), fill(1)])]),
    upgraded: face(2, [damage(16), ifDefeated([damage(10, { target: allEnemies }), fill(1)])]),
  },
  {
    id: cardId("dutch_courage"), name: "Dutch Courage", rarity: "rare", archetype: "bruiser", type: "skill", symbols: ["boot"],
    // 2026-12-06, BRIEF 5.10 (a power that spikes): last call, the Drunk turned into Grit and then doubled, once a fight
    // (Exhaust: one event turn; the every-turn growth is Bad Temper's). Rule 68 reads your Grit after the first gain.
    base: face(0, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1))], ["exhaust"]),
    upgraded: face(0, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1)), gainEnergy(1)], ["exhaust"]),
  },
  {
    id: cardId("bad_temper"), name: "Bad Temper", rarity: "rare", archetype: "bruiser", type: "habit", symbols: ["boot", "key"],
    base: habit(2, badTemper(2)),
    upgraded: habit(2, badTemper(3)),
  },
  {
    id: cardId("back_alley_rules"), name: "Back Alley Rules", rarity: "rare", archetype: "bruiser", type: "habit", symbols: ["book"],
    base: habit(1, backAlley),
    upgraded: habit(0, backAlley),
  },
];
