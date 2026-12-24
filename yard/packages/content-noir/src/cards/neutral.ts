// Bible part 4 section 7: the 50 neutral reward cards, the 16 drinks among
// them, in the section's table order. Bourbon, Bathtub Gin and Smoking Gun are
// part 1's samples. The last 25 are the doubled pool's (2026-12-19): its 8
// drinks, then its 17 others.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): the multi-hits and
// the plain hits hit harder.

import type { CardDef, Condition, Count, Effect, HabitFace, Keyword, Op, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { ANY_NUMBER, allEnemies, apply, block, damage, draw, drink, face, fill, gainEnergy, player, scry, shows } from "../dsl.ts";

const per = (of: Count, p = 1, base = 0) => ({ base, per: p, of });
const delay = (...effect: Op[]): Op => ({ op: "delay", effect });
const spentFace = (cost: number, effect: Effect, spent: Effect, keywords: readonly Keyword[] = []) => ({ ...face(cost, effect, keywords), spent });
const habitFace = (cost: number, passives: Passives): HabitFace => ({ ...face(cost, []), passives });

const exhausted: Count = { count: "exhausted" };
const spentSoFar: Count = { count: "spentThisEncounter" };

const oldPartner: Passives = {
  triggers: [{ on: "turnEnd", when: { cond: "compare", of: { count: "energy" }, atLeast: 1 }, effect: [fill(1)] }],
  statics: [],
};
const nightShift: Passives = { triggers: [], statics: [{ mod: "blockStays" }, { mod: "spendLimitAlways", delta: -1 }] };

// The doubled pool's (plan 2026-12-19, section 4, Drinks and Neutral).
const drunk: Count = { count: "drunk" };
const drinksPlayed: Count = { count: "playedThisTurn", only: "drink" };
const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
const when = (cond: Condition, ...then: Op[]): Op => ({ op: "if", cond, then, else: [] });
const ifDefeated = (...then: Op[]): Op => when({ cond: "targetDefeated" }, ...then);
const exhaustFromHand = (n: number): Op => ({ op: "exhaustFromHand", n });
const raiseThisTurn: Op = { op: "spendLimit", delta: 1, lasts: "turn" };
/** A Habit with a play text of its own (rule 5: in play before that text happens). */
const habitWith = (cost: number, passives: Passives, effect: Effect = []): HabitFace => ({ ...face(cost, effect), passives });
const ricochet = (...effect: Op[]): Passives => ({ triggers: [{ on: "cardMissed", when: null, effect }], statics: [] });
const upInSmoke: Passives = { triggers: [{ on: "turnStart", when: null, effect: [damage(per(exhausted, 2), { target: allEnemies })] }], statics: [] };
// Its price is its engine: at a spend limit of 1 the Floor's wild comes for one spent card that fits no step (rule 29).
const deskJob = (...next: Op[]): Passives => ({
  triggers: [{ on: "floor", when: null, effect: [delay(...next)] }],
  statics: [{ mod: "spendLimitAlways", delta: -1 }],
});

export const neutralCards: readonly CardDef[] = [
  {
    id: cardId("bourbon"), name: "Bourbon", rarity: "common", archetype: "drink", type: "skill", symbols: ["lips"],
    base: face(0, [gainEnergy(2), drink()]),
    upgraded: face(0, [gainEnergy(2), draw(1), drink()]),
  },
  {
    id: cardId("needle_beer"), name: "Needle Beer", rarity: "common", archetype: "drink", type: "attack", symbols: ["boot"],
    // 2026-12-04 (game2-drink item 2): the owner, BRIEF 5.3: "they're cards that don't always give you energy". The
    // burst drink: a free 7 for the turn that has to kill; it was 5 damage and 1 energy. At 8 the expert took it on 80%
    // of offers (dev[0..200)), so it sits a point lower.
    // 2026-12-06, BRIEF 5.10 (multi-hits times Grit, and drink cards stronger for their bill): the drunker, the more
    // swings, each carrying Grit; the Drunk is read as the hits start, before its own Drink. Flat 7 was a damage dead end.
    base: face(0, [damage(4, { times: { base: 2, per: 1, of: { count: "drunk" } } }), drink()]),
    upgraded: face(0, [damage(4, { times: { base: 2, per: 1, of: { count: "drunk" } } }), drink()], ["steady"]),
  },
  {
    id: cardId("coffee_royale"), name: "Coffee Royale", rarity: "common", archetype: "drink", type: "skill", symbols: ["lens"],
    // 2026-12-04 (game2-drink item 2): it now draws the card its scry chose. As a scry and an energy for one Drunk the
    // expert took it on 2% of offers (dev[0..200)), under a plain card of its cost.
    base: face(0, [gainEnergy(1), scry(3), draw(1), drink()]),
    upgraded: face(0, [gainEnergy(1), scry(3), draw(1), { op: "soberUp" }, drink()]),
  },
  {
    id: cardId("applejack"), name: "Applejack", rarity: "common", archetype: "drink", type: "skill", symbols: ["key"],
    // 2026-12-04 (game2-drink item 2): the defensive drink gives no energy, a free 7 Block for the turn a big intent has
    // to be held; it was 1 energy and 4 Block.
    base: face(0, [block(7), drink()]),
    upgraded: face(0, [block(7), { op: "thisTurn", rule: "block" }, drink()]),
  },
  {
    id: cardId("rotgut"), name: "Rotgut", rarity: "uncommon", archetype: "drink", type: "skill", symbols: ["wild"],
    // 2026-12-04: the cap went from 4 to 10 (the owner: "You refuse to drink any more once you've hit ten"), so "plus 1
    // for each Drunk you have" would have paid up to 10 energy. It is the binge's drink instead: 1 energy, and 2 more
    // once you are past the free line, read before its own Drink 2 (game2-drink item 2).
    // At 1 energy sober the expert took it on 11% of offers (dev[0..200)): it gives 2, and 4 past the free line.
    // 2026-12-23: uncommon, its numbers left. It saves 7.2 ±5.5 health of a hard fight with its two drinks counted, as much
    // as a boss's keepsake, where four plain commons save nothing that can be told.
    base: face(0, [gainEnergy(2), { op: "if", cond: { cond: "compare", of: { count: "drunk" }, atLeast: 3 }, then: [gainEnergy(2)], else: [] }, drink(2)]),
    upgraded: face(0, [gainEnergy(2), { op: "if", cond: { cond: "compare", of: { count: "drunk" }, atLeast: 3 }, then: [gainEnergy(2), draw(2)], else: [] }, drink(2)]),
  },
  {
    id: cardId("black_coffee"), name: "Black Coffee", rarity: "common", archetype: "neutral", type: "skill", symbols: ["key"],
    // 2026-12-03 maintainer's ruling on loops: Exhaust, so Drunk is reset once a fight. Repeated, it let any
    // energy drink pay for it and draw it back (Bourbon upgraded with Black Coffee: 1 energy and 2 cards a cycle).
    // 2026-12-03, the bill's critics: it only replaces itself, so clearing a night costs a play and 1 energy;
    // the upgrade chooses that card (Scry 2) rather than drawing a second.
    // 2026-12-06, its new job (the maintainer's ruling 21; 0 of 83 offers as it was): the binge's last play, a card for
    // each Drunk and no bill next turn. Drink for the energy, then the coffee for the cards to spend it on. Exhaust stays
    // with its job: it guards the loop above.
    base: face(1, [draw({ base: 1, per: 1, of: { count: "drunk" } }), { op: "setDrunk", n: 0 }], ["exhaust"]),
    upgraded: face(0, [draw({ base: 1, per: 1, of: { count: "drunk" } }), { op: "setDrunk", n: 0 }], ["exhaust"]),
  },
  {
    id: cardId("walk_it_off"), name: "Walk It Off", rarity: "common", archetype: "neutral", type: "skill", symbols: ["book"],
    base: face(1, [block(7), { op: "shakeOff" }]),
    upgraded: face(1, [block(9), { op: "shakeOff", onto: true }]),
  },
  {
    id: cardId("brass_tacks"), name: "Brass Tacks", rarity: "common", archetype: "neutral", type: "attack", symbols: ["lips"],
    base: face(1, [damage(10), { op: "if", cond: { cond: "targetDefeated" }, then: [draw(1)], else: [] }]),
    upgraded: face(1, [damage(10), { op: "if", cond: { cond: "compare", of: { count: "enemies" }, atMost: 1 }, then: [damage(10)], else: [] }, { op: "if", cond: { cond: "targetDefeated" }, then: [draw(1)], else: [] }]),
  },
  {
    id: cardId("off_the_books"), name: "Off the Books", rarity: "common", archetype: "neutral", type: "skill", symbols: ["wild"],
    // Every optional step asks for 1, so the upgrade keeps the wild instead of filling more (review R19, 2026-12-03).
    base: face(0, [{ op: "fill", n: 1, on: "optional" }], ["exhaust"]),
    upgraded: face(0, [{ op: "fill", n: 1, on: "optional" }]),
  },
  {
    id: cardId("fire_escape"), name: "Fire Escape", rarity: "common", archetype: "neutral", type: "skill", symbols: ["boot"],
    base: face(1, [block(5), { op: "thisTurn", rule: "hand" }, { op: "delay", effect: [raiseThisTurn] }]),
    upgraded: face(0, [block(5), { op: "thisTurn", rule: "hand" }, { op: "delay", effect: [raiseThisTurn] }]),
  },
  {
    id: cardId("bathtub_gin"), name: "Bathtub Gin", rarity: "uncommon", archetype: "drink", type: "skill", symbols: ["wild"],
    base: spentFace(0, [gainEnergy(3), drink(2)], [apply("shaken", 2, allEnemies)], ["exhaust"]),
    upgraded: spentFace(0, [gainEnergy(3), drink(2)], [apply("shaken", 2, allEnemies)]),
  },
  {
    id: cardId("sacramental_wine"), name: "Sacramental Wine", rarity: "uncommon", archetype: "drink", type: "skill", symbols: ["book"],
    // 2026-12-04 (game2-drink item 2): Fill 2, not 1. At Fill 1 it was a wild and an energy for Drink 2, under a plain
    // card of its cost, and picked 3% of the times it was offered (drunk-verify finding 11).
    // The maintainer's ruling 21 (2026-12-04, "Sacramental Wine (forced in, the expert does worse) ... say whether the
    // card or the play is wrong"): the card. In the expert's starting deck on 200 dev runs it cost +1.3 HP an act against
    // no Wine, all of it its Drink 2 at the boss (11.3 HP against 9.6; without the drink 10.3, held unplayed 10.1); a
    // leaf pricing Drunk twice as heavily moved the boss by 0.3. At Drink 1 it costs nothing (-0.3 [-1.6, 1.0]) and
    // closes ordinary cases no faster than at Drink 2; at Fill 3 it paid (-1.7) but closed 12% of them in one turn.
    base: face(0, [gainEnergy(1), fill(2), drink(1)], ["exhaust"]),
    upgraded: face(0, [gainEnergy(1), fill(per(drunk, 1, 2)), drink(1)], ["exhaust"]),
  },
  {
    id: cardId("absinthe"), name: "Absinthe", rarity: "uncommon", archetype: "drink", type: "skill", symbols: ["lips", "book"],
    base: face(0, [draw(3), drink(2)]),
    upgraded: face(0, [draw(ANY_NUMBER), drink(2)]),
  },
  {
    id: cardId("burned_bridges"), name: "Smash the Evidence", rarity: "uncommon", archetype: "neutral", type: "attack", symbols: ["book"],
    base: face(1, [damage(20), { op: "spendLimit", delta: -1, lasts: "turn" }]),
    upgraded: face(1, [damage(24), { op: "spendLimit", delta: -1, lasts: "turn" }, delay({ op: "spendLimit", delta: 1, lasts: "turn" })]),
  },
  {
    id: cardId("clear_your_head"), name: "Second Wind", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["wild"],
    base: face(1, [{ op: "exhaustFromHand", n: 2 }, gainEnergy(per(exhausted))], ["exhaust"]),
    upgraded: face(0, [{ op: "exhaustFromHand", n: 2 }, gainEnergy(per(exhausted))], ["exhaust"]),
  },
  {
    id: cardId("lucky_break"), name: "Lucky Break", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["wild", "wild"],
    base: face(1, [draw(1)]),
    upgraded: shows(["wild", "wild", "wild"], face(1, [draw(1)])),
  },
  {
    id: cardId("beat_him_to_it"), name: "Beat Him to It", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["lens"],
    base: face(1, [{ op: "meter", n: 2 }, draw(2)]),
    upgraded: face(1, [{ op: "if", cond: { cond: "hasMeter" }, then: [{ op: "meter", n: 2 }], else: [fill(1)] }, draw(2)]),
  },
  {
    id: cardId("closing_in"), name: "Closing In", rarity: "uncommon", archetype: "neutral", type: "attack", symbols: ["lips"],
    // Every step of the case brings it back for nothing, spent or played: it wants steps filled one at a time, and often.
    base: { ...face(1, [damage(6)]), returns: "stepFilled" },
    upgraded: { ...face(1, [damage(6, { target: allEnemies })]), returns: "stepFilled" },
  },
  {
    id: cardId("night_owl"), name: "Night Owl", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["wild"],
    base: spentFace(0, [draw(1)], [delay(gainEnergy(1))], ["onceATurn"]),
    upgraded: spentFace(0, [draw(1)], [delay(gainEnergy(1), draw(1))], ["onceATurn"]),
  },
  {
    id: cardId("crowd_control"), name: "Crowd Control", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["key"],
    base: spentFace(1, [block(per({ count: "enemies" }, 3))], [damage(per({ count: "enemies" }, 2), { target: allEnemies })]),
    upgraded: spentFace(1, [block(per({ count: "enemies" }, 3)), delay(block(per({ count: "enemies" }, 3)))], [damage(per({ count: "enemies" }, 2), { target: allEnemies })]),
  },
  {
    id: cardId("smoking_gun"), name: "Smoking Gun", rarity: "rare", archetype: "neutral", type: "attack", symbols: ["boot", "lens"],
    base: face(1, [damage(8)], ["both"]),
    upgraded: face(0, [damage(8)], ["both"]),
  },
  {
    id: cardId("double_shift"), name: "Double Shift", rarity: "rare", archetype: "neutral", type: "skill", symbols: ["wild"],
    base: face(1, [{ op: "twice" }]),
    upgraded: face(0, [{ op: "twice" }]),
  },
  {
    id: cardId("snap_judgment"), name: "Snap Judgment", rarity: "rare", archetype: "neutral", type: "skill", symbols: ["lens"],
    base: face(0, [fill(per({ count: "playedThisTurn" }))], ["exhaust"]),
    upgraded: face(0, [fill(per({ count: "playedThisTurn" }))]),
  },
  {
    id: cardId("old_partner"), name: "Old Partner", rarity: "rare", archetype: "neutral", type: "habit", symbols: ["lips", "key"],
    base: habitFace(2, oldPartner),
    upgraded: habitFace(1, oldPartner),
  },
  {
    id: cardId("night_shift"), name: "Night Shift", rarity: "rare", archetype: "neutral", type: "habit", symbols: ["boot"],
    base: habitWith(1, nightShift),
    upgraded: habitWith(1, nightShift, [block(10)]),
  },
  // 2026-12-19, the owner: "I'd like you to try doubling the number of cards!" The doubled pool's 8 drinks (U11).
  {
    id: cardId("red_eye"), name: "Red Eye", rarity: "common", archetype: "drink", type: "skill", symbols: ["lens"],
    base: face(0, [apply("exposed", 1, player), draw(2), drink()]),
    upgraded: face(0, [draw(2), drink()]),
  },
  {
    id: cardId("gin_rickey"), name: "Gin Rickey", rarity: "common", archetype: "drink", type: "skill", symbols: ["lips"],
    base: face(0, [apply("bleeding", per(drunk, 1, 2)), drink()]),
    upgraded: face(0, [apply("bleeding", per(drunk, 1, 2), allEnemies), drink()]),
  },
  {
    id: cardId("hot_toddy"), name: "Hot Toddy", rarity: "common", archetype: "drink", type: "skill", symbols: ["wild"],
    // Upgraded, the Block is read next turn, when the Drunk this turn built is there to read.
    base: face(0, [gainEnergy(1), delay(block(8)), drink()]),
    upgraded: face(0, [gainEnergy(1), delay(block(per(drunk, 4, 8))), drink()]),
  },
  {
    id: cardId("chaser"), name: "Chaser", rarity: "common", archetype: "drink", type: "skill", symbols: ["key"],
    base: face(0, [raiseThisTurn, drink()]),
    upgraded: face(0, [raiseThisTurn, when(atLeast(drunk, 3), fill(1)), drink()]),
  },
  {
    // Form F0: a hit aimed at an enemy that is gone lands on the next one. It never counts itself (V2).
    id: cardId("bender"), name: "Bender", rarity: "uncommon", archetype: "drink", type: "attack", symbols: ["boot"],
    base: face(0, [damage(4, { times: per(drinksPlayed, 1, 1) }), drink()]),
    // The doubled pool's review (2026-12-20): 4 twice, plus once a Drink card, was Needle Beer on any turn begun sober;
    // the upgrade hits harder once a Drink card instead.
    upgraded: face(0, [damage(4, { times: per({ count: "drinksThisEncounter" }, 1, 1) }), drink()]),
  },
  {
    id: cardId("firewater"), name: "Firewater", rarity: "uncommon", archetype: "drink", type: "skill", symbols: ["wild"],
    base: face(0, [exhaustFromHand(2), gainEnergy(2), drink(2)]),
    // The doubled pool's review (2026-12-20): Drink 2 to Drink took a Drunk from the payoffs this pool added (Bar Napkin,
    // Moonshine, Hot Toddy, Chaser, Red Eye); the upgrade keeps the bill and gives more for it.
    upgraded: face(0, [exhaustFromHand(2), damage(per({ count: "exhausted", in: "turn" }, 5), { target: allEnemies }), gainEnergy(2), drink(2)]),
  },
  {
    id: cardId("last_call"), name: "Last Call", rarity: "uncommon", archetype: "drink", type: "skill", symbols: ["wild"],
    base: face(0, [gainEnergy(per(drinksPlayed, 1, 1)), drink()], ["exhaust"]),
    upgraded: face(0, [gainEnergy(per(drinksPlayed, 1, 1)), drink()]),
  },
  {
    id: cardId("moonshine"), name: "Moonshine", rarity: "rare", archetype: "drink", type: "skill", symbols: ["wild"],
    base: face(0, [gainEnergy(per(drunk)), draw(2), drink(2)], ["exhaust"]),
    // Studied, the drink goes down first and counts.
    upgraded: face(0, [drink(2), gainEnergy(per(drunk)), draw(per(drunk))], ["exhaust"]),
  },
  // The doubled pool's 17 others (U12).
  {
    id: cardId("roundhouse"), name: "Roundhouse", rarity: "common", archetype: "neutral", type: "attack", symbols: ["lips"],
    base: spentFace(1, [damage(6, { target: allEnemies })], [block(4)]),
    upgraded: spentFace(1, [damage(6, { target: allEnemies }), apply("exposed", 1, allEnemies)], [block(4)]),
  },
  {
    // One of the two commons that add to the count of cards Exhausted by being played.
    id: cardId("burn_the_letter"), name: "Burn the Letter", rarity: "common", archetype: "neutral", type: "skill", symbols: ["book"],
    base: face(1, [draw(3)], ["exhaust"]),
    upgraded: face(1, [draw(3), exhaustFromHand(1)], ["exhaust"]),
  },
  {
    id: cardId("clipping"), name: "Save It for Later", rarity: "common", archetype: "neutral", type: "skill", symbols: ["lens", "book"],
    base: face(0, [{ op: "topdeck", n: 1 }, block(5)]),
    upgraded: spentFace(0, [{ op: "topdeck", n: 1 }, block(5)], [block(8)]),
  },
  {
    // The other common that adds to the count of cards Exhausted by being played.
    id: cardId("run_for_it"), name: "Run For It", rarity: "common", archetype: "neutral", type: "skill", symbols: ["boot"],
    base: face(1, [block(15), delay(gainEnergy(-1))]),
    upgraded: face(0, [block(15), delay(gainEnergy(-1))]),
  },
  {
    id: cardId("dig_in"), name: "Dig In", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["key"],
    // Sandbag on sandbag: it is worth a second copy, a thin deck and a long fight.
    base: face(1, [block(per({ count: "timesPlayed", card: cardId("dig_in") }, 8, 4))]),
    upgraded: face(1, [block(per({ count: "timesPlayed", card: cardId("dig_in") }, 8, 4)), { op: "comeBack", to: "drawTop" }]),
  },
  {
    id: cardId("the_hard_way"), name: "The Hard Way", rarity: "uncommon", archetype: "neutral", type: "attack", symbols: ["boot", "book"],
    base: face(1, [damage(18), apply("exposed", 2, player)]),
    upgraded: face(1, [apply("exposed", 2), damage(18), apply("exposed", 2, player)]),
  },
  {
    id: cardId("settle_the_score"), name: "Settle the Score", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["lips"],
    base: face(1, [apply("bleeding", per(spentSoFar))]),
    upgraded: face(1, [apply("bleeding", per(spentSoFar, 2))]),
  },
  {
    id: cardId("clean_slate"), name: "Clean Slate", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["wild"],
    base: face(0, [exhaustFromHand(2), raiseThisTurn]),
    upgraded: face(0, [exhaustFromHand(2), draw(1), raiseThisTurn], ["onceATurn"]),
  },
  {
    id: cardId("morning_edition"), name: "Morning Edition", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["lens"],
    base: spentFace(1, [draw(per({ count: "comingIn" }, 1, 1))], [fill(1)]),
    upgraded: spentFace(1, [draw(per({ count: "comingIn" }, 1, 1))], [fill(per({ count: "comingIn" }, 1, 1))]),
  },
  {
    // Spent, it takes 2 off the Drunk before the next turn reads it (rule 172).
    id: cardId("forty_winks"), name: "Forty Winks", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["key"],
    base: spentFace(1, [block(6)], [{ op: "addDrunk", n: -2 }]),
    upgraded: spentFace(1, [block(6)], [{ op: "addDrunk", n: -2 }, block(6)]),
  },
  {
    // Form F0: a hit aimed at an enemy that is gone lands on the next one; the kill is read on the enemy first chosen.
    id: cardId("knock_down_drag_out"), name: "Knock Down, Drag Out", rarity: "uncommon", archetype: "neutral", type: "attack", symbols: ["boot", "book"],
    // Its foot is worth most early and its words late.
    base: face(2, [damage(5, { times: per({ count: "turn" }, 1) })]),
    upgraded: face(1, [damage(5, { times: per({ count: "turn" }, 1) })]),
  },
  {
    id: cardId("on_a_roll"), name: "On a Roll", rarity: "uncommon", archetype: "neutral", type: "skill", symbols: ["wild"],
    base: face(1, [when(atLeast({ count: "playedThisTurn" }, 3), gainEnergy(1), draw(2))], ["onceATurn"]),
    upgraded: face(1, [draw(1), when(atLeast({ count: "playedThisTurn" }, 3), gainEnergy(1), draw(2))], ["onceATurn"]),
  },
  {
    // The upgrade's "Apply 1 Shaken to all enemies." is not the plan's: with the Shaken on a miss alone, lint 13 found no
    // reachable state that tells the faces apart (no Attack card misses between the Habit landing and the turn's end).
    id: cardId("ricochet"), name: "Even a Miss Hurts", rarity: "uncommon", archetype: "neutral", type: "habit", symbols: ["boot"],
    base: habitWith(1, ricochet(apply("bleeding", 3, allEnemies)), [block(6)]),
    upgraded: habitWith(1, ricochet(apply("bleeding", 3, allEnemies), apply("shaken", 1, allEnemies)), [block(6), apply("shaken", 1, allEnemies)]),
  },
  {
    id: cardId("wade_in"), name: "Wade In", rarity: "uncommon", archetype: "neutral", type: "attack", symbols: ["boot"],
    base: face(2, [damage(4, { target: allEnemies, times: per({ count: "enemies" }, 1, 1) })]),
    upgraded: face(2, [damage(4, { target: allEnemies, times: per({ count: "met" }, 1, 1) })]),
  },
  {
    id: cardId("up_in_smoke"), name: "Up in Smoke", rarity: "rare", archetype: "neutral", type: "habit", symbols: ["book", "wild"],
    base: habitWith(2, upInSmoke, [exhaustFromHand(2)]),
    upgraded: habitWith(2, upInSmoke, [exhaustFromHand(4)]),
  },
  {
    // T3: one of the seven spends that last past the turn, rare and Exhaust on both faces.
    id: cardId("big_score"), name: "The Sky's the Limit", rarity: "rare", archetype: "neutral", type: "skill", symbols: ["key", "wild"],
    base: face(2, [{ op: "spendLimit", delta: 1, lasts: "encounter" }], ["exhaust"]),
    upgraded: face(2, [{ op: "spendLimit", delta: 1, lasts: "encounter" }, draw(2)], ["exhaust"]),
  },
  {
    // The upgrade's "Draw 1 card." is not the plan's: with the energy on the Floor's draw alone, lint 13 found no
    // reachable state that tells the faces apart (no Floor comes between the Habit landing and the turn's end).
    id: cardId("desk_job"), name: "Desk Job", rarity: "rare", archetype: "neutral", type: "habit", symbols: ["book"],
    base: habitWith(1, deskJob(draw(3))),
    upgraded: habitWith(1, deskJob(draw(3), gainEnergy(1)), [draw(1)]),
  },
];
