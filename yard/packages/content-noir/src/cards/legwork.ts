// Bible part 4 section 2: the 13 Legwork (lens) reward cards, in the section's
// table order. Canvass and Paper Trail are part 1's samples.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): a scry that pays in
// Grit and damage, and Block from the window. The window's 3 is 2 where it is legwork's identity, not a cap for safety:
// at 2, one Snoop opens it, so the window pays sooner. Dead to Rights is uncommon.

import type { CardDef, Condition, Count, Effect, HabitFace, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, chosen, damage, draw, face, gainEnergy, scry } from "../dsl.ts";

const window: Count = { count: "windowSize" };
const windowHolds = (n: number): Condition => ({ cond: "compare", of: window, atLeast: n });

const longWayRound: Passives = { triggers: [{ on: "scried", when: null, effect: [draw(1)] }], statics: [] };
// 2026-12-06, BRIEF 5.10 (a power that spikes in every deck, with no narrow condition): Legwork's Demon Form, fed by the
// deck's own action. In Ahead of the Story's rare slot (0 of 52 offers taken by the expert on Hard).
const deadToRights: Passives = { triggers: [{ on: "scried", when: null, effect: [{ op: "gainGrit", n: 2 }] }], statics: [] };
// 2026-12-06, BRIEF 5.10 (the owner on narrow conditions: "you have to have the right conditions for it to be good"):
// Case Board, Telegraphed and Cross-Check ask for 3, which Snoop's own Scry 3 opens, not 4.
const caseBoard: Passives = { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1, when: windowHolds(2) }] };

// The doubled pool (plan 2026-12-19, section 4, Legwork): a Habit's own play text (form F5: the Habit is in play first,
// so an upgraded face's own scry sets off its own "Whenever you scry").
const habit = (cost: number, passives: Passives, effect: Effect = []): HabitFace => ({ ...face(cost, effect), passives });
const ifWindow = (n: number, then: Effect): Effect => [{ op: "if", cond: windowHolds(n), then, else: [] }];
const nextTurn = (...effect: Effect): Effect => [{ op: "delay", effect }];
const onScry = (...effect: Effect): Passives => ({ triggers: [{ on: "scried", when: null, effect }], statics: [] });
const keepAnEyeOut = onScry(block(3));
const everyMoveHeMakes = onScry(apply("exposed", 1, allEnemies));
const casingTheJoint: Passives = { triggers: [{ on: "turnEnd", when: null, effect: [damage({ base: 0, per: 3, of: window }, { target: allEnemies })] }], statics: [] };
const scried: Count = { count: "scriedThisEncounter" };
const shakenOnTarget: Count = { count: "statusStacks", status: "shaken", target: chosen };
const sameTimeTomorrow = { mod: "endOfTurnKeep", which: "all", to: "drawTop" } as const;

export const legworkCards: readonly CardDef[] = [
  {
    id: cardId("canvass"), name: "Canvass", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens", "lips"],
    base: face(1, [scry(4)]),
    upgraded: face(1, [scry(6)]),
  },
  {
    id: cardId("shoe_leather"), name: "Shoe Leather", rarity: "common", archetype: "legwork", type: "attack", symbols: ["lens"],
    base: face(1, [damage(7), scry(2)]),
    upgraded: face(1, [damage(9), scry(3)]),
  },
  {
    id: cardId("peephole"), name: "Peephole", rarity: "common", archetype: "legwork", type: "skill", symbols: ["wild"],
    base: face(0, [scry(2)]),
    upgraded: face(0, [scry(3)]),
  },
  {
    id: cardId("stakeout"), name: "Stakeout", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(1, [block({ base: 4, per: 2, of: window })]),
    upgraded: face(1, [block({ base: 5, per: 3, of: window })]),
  },
  {
    id: cardId("paper_trail"), name: "Paper Trail", rarity: "uncommon", archetype: "legwork", type: "attack", symbols: ["lens", "book"],
    // 2026-12-06, BRIEF 5.10 (scaling): it grows with every card the deck has dug through this fight (the multiply
    // design). On the window (3 a card, 2 energy) it was a dead end: the window is drawn from every turn and stays small.
    base: face(1, [damage({ base: 3, per: 2, of: { count: "scriedThisEncounter" } })]),
    upgraded: face(1, [damage({ base: 3, per: 3, of: { count: "scriedThisEncounter" } })]),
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
    base: face(2, [damage(5, { target: allEnemies }), scry(3)]),
    upgraded: face(2, [damage(7, { target: allEnemies }), scry(4)]),
  },
  {
    id: cardId("long_way_round"), name: "Long Way Round", rarity: "uncommon", archetype: "legwork", type: "habit", symbols: ["book", "wild"],
    base: { ...face(1, []), passives: longWayRound },
    upgraded: { ...face(0, []), passives: longWayRound },
  },
  {
    id: cardId("eyes_open"), name: "Eyes Open", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lips"],
    // The upgrade asked a window of 5 and so was worse than the base in a window of 4 (act1-rulings 15: the upgraded face
    // is never worse at any state); both ask the same (2026-12-06, BRIEF 5.10 on narrow conditions): 2, as Case Board's.
    base: face(1, [scry(3), { op: "if", cond: windowHolds(2), then: [gainEnergy(1)], else: [] }]),
    upgraded: face(1, [scry(4), { op: "if", cond: windowHolds(2), then: [gainEnergy(1)], else: [] }]),
  },
  {
    id: cardId("dead_to_rights"), name: "Dead to Rights", rarity: "uncommon", archetype: "legwork", type: "habit", symbols: ["lens"],
    base: { ...face(1, []), passives: deadToRights },
    upgraded: { ...face(0, []), passives: deadToRights },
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
  // The doubled pool (plan 2026-12-19, section 4, Legwork): 13 more, in the plan's order.
  {
    id: cardId("keep_an_eye_out"), name: "Keep an Eye Out", rarity: "common", archetype: "legwork", type: "habit", symbols: ["wild"],
    base: habit(1, keepAnEyeOut),
    upgraded: habit(1, keepAnEyeOut, [scry(2)]),
  },
  {
    id: cardId("police_whistle"), name: "Police Whistle", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(1, [scry(2), ...ifWindow(2, [apply("exposed", 2, allEnemies)])]),
    upgraded: face(1, [scry(2), apply("exposed", 2, allEnemies), ...ifWindow(2, [apply("shaken", 2, allEnemies)])]),
  },
  {
    id: cardId("plant_a_tail"), name: "Plant a Tail", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens", "key"],
    base: face(1, [scry(2), ...nextTurn(draw(2))]),
    upgraded: { ...face(1, [scry(2), ...nextTurn(draw(2))]), spent: nextTurn(draw(1)) },
  },
  {
    // The upgrade's kill clause comes before its scry, so "this" is still the hit when the scry stops for its choice.
    id: cardId("tail_him"), name: "Tail Him", rarity: "common", archetype: "legwork", type: "attack", symbols: ["boot", "lens"],
    base: face(1, [damage(9), { op: "if", cond: { cond: "targetDefeated" }, then: [scry(4)], else: [] }]),
    upgraded: face(1, [damage(12), { op: "if", cond: { cond: "targetDefeated" }, then: [gainEnergy(1)], else: [] }, scry(4)]),
  },
  {
    // Legwork's second power (economy.powers).
    id: cardId("casing_the_joint"), name: "Casing the Joint", rarity: "uncommon", archetype: "legwork", type: "habit", symbols: ["lens", "key"],
    base: habit(1, casingTheJoint),
    upgraded: habit(1, casingTheJoint, [scry(3)]),
  },
  {
    id: cardId("every_move_he_makes"), name: "Every Move He Makes", rarity: "uncommon", archetype: "legwork", type: "habit", symbols: ["lens"],
    base: habit(1, everyMoveHeMakes),
    upgraded: habit(1, everyMoveHeMakes, [apply("exposed", 2, allEnemies)]),
  },
  {
    // V34a, built and unused until now: a spend from the window raises no limit (T3 does not count it). The upgrade's
    // "Scry 1." is not the plan's: with only the scry rider, lint 13 found no state that tells the faces apart (nothing
    // scries between the Habit landing and the turn's end). Its own scry shows the rider as it lands (F5): it reveals 2.
    id: cardId("legman"), name: "Legman", rarity: "uncommon", archetype: "legwork", type: "habit", symbols: ["key", "wild"],
    base: habit(1, { triggers: [], statics: [{ mod: "spendFromWindow" }] }),
    upgraded: habit(1, { triggers: [], statics: [{ mod: "spendFromWindow" }, { mod: "scryBonus", n: 1 }] }, [scry(1)]),
  },
  {
    id: cardId("sweat_him"), name: "Sweat Him", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(1, [apply("shaken", 1), scry({ base: 2, per: 1, of: shakenOnTarget })]),
    upgraded: face(1, [apply("shaken", 2, allEnemies), scry({ base: 2, per: 1, of: shakenOnTarget })]),
  },
  {
    // Two scries, so whatever watches for a scry fires twice (T5: lint 12 counts each).
    id: cardId("second_look"), name: "Second Look", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(1, [scry(2), scry(2)]),
    upgraded: face(1, [scry(2), scry(2), scry(2)]),
  },
  {
    id: cardId("throw_out_the_duds"), name: "Throw Out the Duds", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lens", "wild"],
    base: face(1, [{ op: "exhaustFromHand", n: 2 }, scry(5)]),
    upgraded: face(1, [{ op: "exhaustFromHand", n: 2 }, scry({ base: 5, per: 1, of: { count: "exhausted" } })]),
  },
  {
    // T2: a Hesitate Exhausts on both faces.
    id: cardId("read_his_moves"), name: "Read His Moves", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lips", "book"],
    base: face(1, [scry(3), ...ifWindow(3, [{ op: "changeIntent", target: chosen, to: "hesitate" }])], ["exhaust"]),
    upgraded: face(1, [scry(3), ...ifWindow(3, [{ op: "changeIntent", target: chosen, to: "hesitate" }, apply("shaken", 3)])], ["exhaust"]),
  },
  {
    // Form F0: a hit aimed at an enemy that is gone lands on the next one, so every card scried is a hit.
    id: cardId("caught_red_handed"), name: "Caught Red-Handed", rarity: "rare", archetype: "legwork", type: "attack", symbols: ["boot", "lens"],
    base: face(2, [damage(3, { times: { base: 0, per: 1, of: scried } })], ["exhaust"]),
    upgraded: face(2, [damage(3, { times: { base: 0, per: 1, of: scried } })]),
  },
  {
    // V31's whole hand to the draw pile, built and unused until now.
    id: cardId("same_time_tomorrow"), name: "Same Time Tomorrow", rarity: "rare", archetype: "legwork", type: "habit", symbols: ["lens"],
    base: habit(2, { triggers: [], statics: [sameTimeTomorrow] }),
    upgraded: habit(2, { triggers: [], statics: [sameTimeTomorrow, { mod: "drawPerTurn", delta: 1 }] }),
  },
];
