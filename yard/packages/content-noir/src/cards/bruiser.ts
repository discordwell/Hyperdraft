// Bible part 4 section 1: the 26 Bruiser (boot) reward cards, in the section's
// table order. Flurry, Haymaker, Knuckle Up and Dutch Courage are part 1's
// samples. The last 13 are the doubled pool's (2026-12-19).
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): Grit, and the hits
// it multiplies: the multi-hits hit more often, so Grit multiplies them (the owner's own winning line, "cards that hit
// multiple times, plus strength gain"), and Bad Temper is uncommon, so it is offered before the boss.

import type { Amount, CardDef, Condition, Count, DamageOp, Effect, HabitFace, Op, StaticMod, Trigger } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, chosen, damage, draw, drink, face, fill, gainEnergy, perAttacker, player } from "../dsl.ts";

const grit: Count = { count: "statusStacks", status: "grit", target: player };
const perGrit = (per: number, base = 0): Amount => ({ base, per, of: grit });
const gainGrit = (n: Amount): Op => ({ op: "gainGrit", n });
const ifDefeated = (then: Effect): Op => ({ op: "if", cond: { cond: "targetDefeated" }, then, else: [] });

/** Deal 5 once for each card you played this turn (V2, V10). */
const combination = (target: DamageOp["target"]): Op => damage(5, { times: { base: 0, per: 1, of: { count: "playedThisTurn" } }, target });

const habit = (cost: number, trigger: Trigger): HabitFace => ({ ...face(cost, []), passives: { triggers: [trigger], statics: [] } });
/** A Habit with a play text of its own (rule 5: in play before that text happens) and any passives. */
const habitWith = (cost: number, effect: Effect, triggers: readonly Trigger[], statics: readonly StaticMod[] = []): HabitFace => ({ ...face(cost, effect), passives: { triggers, statics } });

const exposedOnTarget: Count = { count: "statusStacks", status: "exposed", target: chosen };
const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
/** Form F3: your Block, the number on screen. */
const yourBlock: Amount = { base: 0, per: 1, of: { count: "block" } };
const nextTurn = (...effect: Op[]): Op => ({ op: "delay", effect });

// 2026-12-06, BRIEF 5.10 (the owner: "Why not just let Mean Drunk scale indefinitely? ... games are meant to feel like
// you're breaking the game a little bit"): no cap kept only for safety. Grit ends with the encounter (rule 97), so
// growing it farms nothing; Mean Drunk's old stop at 4 Grit (ruling 13) is gone, and each drink still pays its bill.
/** Before he knows you are there: only as the first card of a turn. */
const opener = (...effect: Effect): Op => ({ op: "if", cond: { cond: "compare", of: { count: "playedThisTurn" }, atMost: 0 }, then: effect, else: [] });
const meanDrunk: Trigger = { on: "drinkPlayed", when: null, effect: [gainGrit(2)] };
// 2026-12-06, BRIEF 5.10 ("Each of the five decks gets at least one power that spikes, on Demon Form's shape"): Bad
// Temper is the Bruiser's Demon Form, a temper that gets worse every round. Its old trigger (Grit when an enemy put a
// status on you, stopping at 5) fired in 1 fight of 4,800 (tune-damage-census).
const badTemper = (n: Amount): Trigger => ({ on: "turnStart", when: null, effect: [gainGrit(n)] });
const backAlley = (times: number): Trigger => ({ on: "enemyAttacked", when: null, effect: [damage(8, { times, target: { sel: "subject" } })] });

// The doubled pool's Bruiser triggers. Hothead is the deck's second power: Bad Temper pays for Grit held, this for
// each time Grit arrives (form F4 prints "Whenever you gain Grit"; form F5 lets its own 2 Grit deal its 6).
const shortFuse: Trigger = { on: "statusApplied", to: "player", status: "grit", when: null, effect: [damage(6, { target: allEnemies })] };
const shorterFuse: Trigger = { ...shortFuse, effect: [damage(perGrit(3), { target: allEnemies })] };
// Form F2: only a spent card that shows a boot (a wild counts, rule 2) pays, so a deck that gives up its own punches gains.
const workingStiff: Trigger = { on: "cardSpent", when: { cond: "subjectHas", has: "boot" }, effect: [gainGrit(2)] };
const floorGrit: Trigger = { on: "floor", when: null, effect: [gainGrit(2)] };
const mopTheFloor: Trigger = { on: "enemyDefeated", when: null, effect: [damage(5, { target: allEnemies })] };
const lastManStanding: Trigger = { on: "turnEnd", when: null, effect: [damage(yourBlock, { target: allEnemies })] };
// Once a turn by its hook, behind a Grit threshold: as "whenever you gain Grit, Fill 1" it closed ordinary cases on turn 2.
const hardBoiled: Trigger = { on: "turnStart", when: atLeast(grit, 5), effect: [fill(1)] };

export const bruiserCards: readonly CardDef[] = [
  {
    id: cardId("flurry"), name: "Flurry", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "key"],
    base: face(1, [damage(3, { times: 4 })]),
    upgraded: face(1, [damage(3, { times: { base: 4, per: 1, of: { ...grit, every: 3 } } })]),
  },
  {
    id: cardId("haymaker"), name: "Haymaker", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot"],
    // 2026-12-06, BRIEF 5.10 (scaling that multiplies): Spire's Heavy Blade, Grit counted three times (five upgraded) with
    // rule 65's own; spent it banks the Grit the next one counts, Spit on Your Hands' model. Flat 15 was the census's
    // first damage dead end.
    base: { ...face(2, [damage(perGrit(3, 15))]), spent: [gainGrit(1)] },
    upgraded: { ...face(2, [damage(perGrit(3, 18)), ifDefeated([damage({ base: 0, per: 1, of: { count: "dealt", over: true } }, { target: allEnemies })])]), spent: [gainGrit(1)] },
  },
  {
    id: cardId("spit_on_your_hands"), name: "Spit on Your Hands", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "key"],
    base: { ...face(1, [damage(7)]), spent: [gainGrit(1)] },
    upgraded: { ...face(1, [damage(7)]), spent: [gainGrit(1), { op: "comeBack", to: "drawTop" }] },
  },
  {
    id: cardId("sucker_punch"), name: "Sucker Punch", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "lens"],
    base: face(1, [apply("exposed", 1), damage(3, { times: 3 })]),
    upgraded: face(1, [{ op: "repeat", times: 3, effect: [apply("exposed", 1), damage(3)] }]),
  },
  {
    id: cardId("knuckle_up"), name: "Knuckle Up", rarity: "uncommon", archetype: "bruiser", type: "skill", symbols: ["boot"],
    base: face(1, [{ op: "gainGrit", n: perAttacker(1, 1) }]),
    upgraded: face(1, [gainGrit({ base: 1, per: 1, of: { count: "enemies" } })]),
  },
  {
    id: cardId("combination"), name: "Combination", rarity: "uncommon", archetype: "bruiser", type: "attack", symbols: ["boot"],
    base: face(1, [combination(chosen)]),
    upgraded: face(1, [combination(allEnemies)]),
  },
  {
    id: cardId("iron_jaw"), name: "Iron Jaw", rarity: "uncommon", archetype: "bruiser", type: "skill", symbols: ["key"],
    base: face(1, [block(perGrit(3, 4))]),
    upgraded: face(1, [block(perGrit(3, 6)), { op: "if", cond: atLeast(grit, 4), then: [gainEnergy(1)], else: [] }]),
  },
  {
    id: cardId("mean_drunk"), name: "Mean Drunk", rarity: "uncommon", archetype: "bruiser", type: "habit", symbols: ["lips"],
    base: habit(1, meanDrunk),
    upgraded: habit(0, meanDrunk),
  },
  {
    id: cardId("low_blow"), name: "Low Blow", rarity: "uncommon", archetype: "bruiser", type: "attack", symbols: ["lens", "lips"],
    base: face(1, [damage(6), apply("exposed", perGrit(1))]),
    upgraded: face(1, [damage(6), apply("exposed", perGrit(1)), apply("bleeding", perGrit(1))]),
  },
  {
    id: cardId("throw_him_out"), name: "Throw Him Out", rarity: "uncommon", archetype: "bruiser", type: "attack", symbols: ["boot", "wild"],
    // 2026-12-06, BRIEF 5.10 (crowds stay, and a big turn): the kill that clears the room brings the next wave in just
    // in (rules 54, 180), and the splash lands on them as they come (rule 68). Fill 1 on both faces: the upgrade's
    // second Fill became the bigger splash.
    base: face(2, [damage(14), ifDefeated([damage(10, { target: allEnemies }), fill(1)])]),
    upgraded: face(2, [damage(14), ifDefeated([damage(10, { target: allEnemies }), fill(1), gainEnergy(2)])]),
  },
  {
    id: cardId("dutch_courage"), name: "Dutch Courage", rarity: "rare", archetype: "bruiser", type: "skill", symbols: ["boot"],
    // 2026-12-06, BRIEF 5.10 (a power that spikes): last call, the Drunk turned into Grit and then doubled, once a fight
    // (Exhaust: one event turn; the every-turn growth is Bad Temper's). Rule 68 reads your Grit after the first gain.
    // The one tuning's dial (2026-12-08, BRIEF 5.19, the owner: "Feels like scaling grit is very very strong ... the
    // double grit card"): it costs 1 on both faces (the upgrade's energy pays it back) and its first gain is 1 again, plus
    // 1 a Drunk; the doubling stays. Extra loose's 0 cost and 2 (3) made it the card sweep's largest outlier in every act
    // (Act 2 +5.7 / +9.0 HP a fight where rares sit at -2.5); only both changes bring both faces into the rares' spread
    // (Act 2 -1.8 / -0.7, Act 3 -0.1 / +0.7; notes/one-tuning-design.md 3.4).
    base: face(1, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1))], ["exhaust"]),
    upgraded: face(1, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1)), gainEnergy(1)], ["exhaust"]),
  },
  {
    id: cardId("bad_temper"), name: "Bad Temper", rarity: "uncommon", archetype: "bruiser", type: "habit", symbols: ["boot", "key"],
    base: habit(2, badTemper(3)),
    upgraded: habit(2, badTemper({ base: 0, per: 1, of: { count: "turn" } })),
  },
  {
    id: cardId("back_alley_rules"), name: "Back Alley Rules", rarity: "rare", archetype: "bruiser", type: "habit", symbols: ["book"],
    base: habit(1, backAlley(1)),
    upgraded: habit(1, backAlley(2)),
  },
  // 2026-12-19, the owner: "I'd like you to try doubling the number of cards!" The Bruiser's 13 of the doubled pool.
  {
    id: cardId("kidney_punch"), name: "Kidney Punch", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "lens"],
    base: face(1, [damage(6), opener(damage(6))]),
    upgraded: face(1, [damage(6), opener(damage(6), apply("exposed", 2))]),
  },
  {
    id: cardId("stare_down"), name: "Stare Down", rarity: "common", archetype: "bruiser", type: "skill", symbols: ["boot", "lips"],
    base: face(1, [apply("shaken", perGrit(1))]),
    upgraded: face(1, [apply("shaken", perGrit(1), allEnemies)]),
  },
  {
    id: cardId("lead_with_your_chin"), name: "Lead With Your Chin", rarity: "common", archetype: "bruiser", type: "skill", symbols: ["boot"],
    base: face(0, [gainGrit(3), apply("exposed", 2, player)]),
    upgraded: face(0, [gainGrit(3), apply("exposed", 2, player), apply("exposed", 2, allEnemies)]),
  },
  {
    id: cardId("stiff_arm"), name: "Stiff-Arm", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["key"],
    base: face(1, [damage(yourBlock)]),
    upgraded: face(1, [block(4), damage(yourBlock)]),
  },
  {
    // Hothead, not Short Fuse: a quick temper called a short fuse is about 1958. The key keeps the old name (2026-12-20).
    id: cardId("short_fuse"), name: "Hothead", rarity: "uncommon", archetype: "bruiser", type: "habit", symbols: ["boot"],
    base: habitWith(2, [gainGrit(2)], [shortFuse]),
    upgraded: habitWith(2, [gainGrit(2)], [shorterFuse]),
  },
  {
    id: cardId("working_stiff"), name: "Working Stiff", rarity: "uncommon", archetype: "bruiser", type: "habit", symbols: ["boot", "key"],
    // The upgrade leads with 2 Grit beside the plan's Floor rider: a turn that plays the Habit spends one card at most, so
    // the Floor (2 spent) never comes in a state lint 13 reaches, and the rider alone told the faces apart in none.
    base: habit(1, workingStiff),
    upgraded: habitWith(1, [gainGrit(2)], [workingStiff, floorGrit]),
  },
  {
    id: cardId("make_an_example"), name: "Make an Example", rarity: "uncommon", archetype: "bruiser", type: "attack", symbols: ["boot"],
    base: face(1, [damage(11), ifDefeated([apply("shaken", 2, allEnemies)])]),
    upgraded: face(1, [damage(11), ifDefeated([apply("shaken", 2, allEnemies), apply("exposed", 2, allEnemies)])]),
  },
  {
    // Play Possum, not Rope-a-Dope, a word of 1974. The key keeps the old name (2026-12-20).
    id: cardId("rope_a_dope"), name: "Play Possum", rarity: "uncommon", archetype: "bruiser", type: "skill", symbols: ["boot", "key"],
    base: face(1, [block(10), nextTurn(gainGrit(3))]),
    upgraded: face(1, [block(10), apply("shaken", 2, allEnemies), nextTurn(gainGrit(3))]),
  },
  {
    id: cardId("pile_on"), name: "Pile On", rarity: "uncommon", archetype: "bruiser", type: "attack", symbols: ["boot", "lips"],
    base: face(1, [damage(4, { times: { base: 1, per: 1, of: exposedOnTarget } })]),
    upgraded: face(1, [apply("exposed", 1), damage(4, { times: { base: 1, per: 1, of: exposedOnTarget } })]),
  },
  {
    id: cardId("mop_the_floor"), name: "Mop the Floor", rarity: "uncommon", archetype: "bruiser", type: "habit", symbols: ["wild"],
    base: habit(1, mopTheFloor),
    upgraded: habitWith(1, [damage(5, { target: allEnemies })], [mopTheFloor]),
  },
  {
    id: cardId("one_for_the_road"), name: "One for the Road", rarity: "uncommon", archetype: "bruiser", type: "attack", symbols: ["boot", "lips"],
    base: face(0, [damage(7), gainGrit(1), drink()]),
    upgraded: face(0, [damage(7, { times: 2 }), gainGrit(1), drink()]),
  },
  {
    id: cardId("last_man_standing"), name: "Guard Up, They Fall", rarity: "rare", archetype: "bruiser", type: "habit", symbols: ["boot", "key"],
    base: habit(2, lastManStanding),
    upgraded: habitWith(2, [block(10)], [lastManStanding]),
  },
  {
    id: cardId("hard_boiled"), name: "Hard-Boiled", rarity: "rare", archetype: "bruiser", type: "habit", symbols: ["book", "wild"],
    base: habitWith(2, [gainGrit(3)], [hardBoiled]),
    upgraded: habitWith(2, [gainGrit(5)], [hardBoiled]),
  },
];
