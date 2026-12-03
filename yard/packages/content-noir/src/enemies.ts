// Bible part 1 section 6.4: seven enemies. Below them, the provisional Act 1
// enemies the provisional cases need, from story part 2 section 10, with
// hit points picked inside part 1 section 3.3's bands and not yet tuned.
// Unit: noir content (U6).

import type { EnemyDef } from "@yard/core";
import { enemyId, stepKey } from "@yard/core";
import { CUFFLINK } from "./flags.ts";
import { BRUISE } from "./cards/junk.ts";
import { action, advance, allEnemies, always, apply, attack, cycle, gainBlock, pick, player, self, summon } from "./dsl.ts";

export const SEWER_RAT = enemyId("sewer_rat");
export const MUGGER = enemyId("mugger");
export const PICKPOCKET = enemyId("pickpocket");
export const GOON = enemyId("goon");
export const BIG_SAL = enemyId("big_sal");
export const BUTLER = enemyId("butler");
export const CHORISTER = enemyId("chorister");

// Provisional (story part 2 section 10, untuned).
export const JUNGLE_BUZZARD = enemyId("jungle_buzzard");
export const YARD_BULL = enemyId("yard_bull");
export const PEACOAT = enemyId("peacoat");
export const PROFESSOR = enemyId("professor");
export const RAGMAN = enemyId("ragman");
export const DEBTOR = enemyId("debtor");
export const RAGPICKER = enemyId("ragpicker");

// The boss case's step whose filling swaps the Ragman's Call in a Debt (rule 139).
export const READ_THE_DEBTS = stepKey("read_the_debts");

const jostle = action("jostle", "Jostle", [attack(4)]);
const punch = action("punch", "Punch", [attack(5)]);
const grab = action("grab", "Grab", [attack(2), apply("exposed", 2, player)]);
const shakedown = action("shakedown", "Shakedown", [attack(8)]);
const holdTheNote = action("hold_the_note", "Hold the Note", [apply("grit", 1, allEnemies)]);

export const sampleEnemies: readonly EnemyDef[] = [
  {
    id: SEWER_RAT, name: "Sewer Rat", acts: [1, 3], role: "swarm", hp: 5,
    pattern: always("bite", "Bite", [attack(2)]),
    triggers: [],
  },
  {
    id: MUGGER, name: "Mugger", acts: [1], role: "bruiser", hp: 26,
    pattern: cycle([action("size_up", "Size Up", [apply("grit", 1, self)])], [action("swing", "Swing", [attack(3)])]),
    triggers: [],
  },
  {
    id: PICKPOCKET, name: "Pickpocket", acts: [1], role: "skirmisher", hp: 14,
    pattern: cycle([jostle], [action("duck_away", "Duck Away", [gainBlock(6)]), jostle]),
    triggers: [],
  },
  {
    // Section 6.4: "at even odds, but it never grabs twice in a row, so it
    // punches about 2 turns in 3". A Grab forces a Punch, and after a Punch it
    // is a coin flip, so the long-run share is 1 / (1 + 1/2) = 2/3 punches.
    // content-noir/test/odds.test.ts holds every stated odds to 5 points.
    id: GOON, name: "Goon", acts: [1, 2], role: "minion", hp: 14,
    pattern: pick([], [{ action: punch, weight: 1, notTwice: false }, { action: grab, weight: 1, notTwice: true }]),
    triggers: [],
  },
  {
    id: BIG_SAL, name: "Big Sal", acts: [1], role: "elite", hp: 56,
    pattern: cycle([shakedown], [
      action("call_the_boys", "Call the Boys", [summon(GOON, 1, 2)]),
      action("count_the_money", "Count the Money", [gainBlock(10), apply("grit", 1, self)]),
      shakedown,
    ]),
    triggers: [],
  },
  {
    id: BUTLER, name: "The Butler", acts: [1], role: "rival", hp: 18,
    pattern: always("feeds_the_fire", "Feeds the Fire", [advance(1)]),
    triggers: [],
  },
  {
    id: CHORISTER, name: "Chorister", acts: [3], role: "support", hp: 34,
    pattern: cycle([holdTheNote], [action("hymnal", "Hymnal", [attack(6)]), holdTheNote]),
    triggers: [],
  },
];

const classIsInSession = action("class_is_in_session", "Class Is in Session", [summon(PICKPOCKET, 1, 2)]);
const openTheLedger = action("open_the_ledger", "Open the Ledger", [summon(DEBTOR, 1)]);
const callInADebt = action("call_in_a_debt", "Call in a Debt", [summon(DEBTOR, 1, 2)]);

/** Provisional: story part 2 section 10's Act 1 roster for the provisional cases. Hit points are untuned. */
export const provisionalEnemies: readonly EnemyDef[] = [
  {
    id: JUNGLE_BUZZARD, name: "Jungle Buzzard", acts: [1], role: "bruiser", hp: 12,
    pattern: cycle([], [action("swig", "Swig", [apply("grit", 2, self)]), action("bottle", "Bottle", [attack(5)])]),
    triggers: [],
  },
  {
    id: YARD_BULL, name: "Yard Bull", acts: [1], role: "bruiser", hp: 16,
    pattern: cycle([], [action("lantern_up", "Lantern Up", [gainBlock(8)]), action("club", "Club", [attack(8), apply("shaken", 2, player)])]),
    triggers: [],
  },
  {
    id: PEACOAT, name: "The Peacoat", acts: [1], role: "elite", hp: 52,
    pattern: cycle([], [action("two_swings", "Two Swings", [attack(7, 2)]), action("laugh_it_off", "Laugh It Off", [gainBlock(12), apply("grit", 2, self)])]),
    triggers: [],
  },
  {
    id: PROFESSOR, name: "The Professor", acts: [1], role: "elite", hp: 44,
    pattern: cycle([], [
      classIsInSession,
      action("rap_the_knuckles", "Rap the Knuckles", [attack(8), apply("shaken", 2, player)]),
      action("hold_forth", "Hold Forth", [gainBlock(12)]),
    ]),
    triggers: [],
  },
  {
    // Story section 10: Foreclose is "4, once for each Debtor": the hits count Debtors (AttackOp.times), so Grit pays on each.
    id: RAGMAN, name: "The Ragman", acts: [1], role: "boss", hp: 110,
    pattern: cycle([openTheLedger], [
      callInADebt,
      action("hooked_pole", "Hooked Pole", [attack(12)]),
      action("foreclose", "Foreclose", [attack(4, { base: 0, per: 1, of: { count: "enemiesNamed", enemy: DEBTOR } })]),
    ], [
      { when: { swap: "stepFilled", step: READ_THE_DEBTS }, from: callInADebt, to: action("count_it_twice", "Count It Twice", [gainBlock(12), apply("grit", 1, self)]) },
      { when: { swap: "flag", flag: CUFFLINK }, from: openTheLedger, to: action("hesitate", "Hesitate", []) },
    ]),
    triggers: [],
  },
  {
    // Story section 10: Hook (5) alternating with Rags (a Bruise into your discard). Hit points untuned.
    id: RAGPICKER, name: "Ragpicker", acts: [1], role: "nuisance", hp: 14,
    pattern: cycle([], [action("hook", "Hook", [attack(5)]), action("rags", "Rags", [{ op: "addJunk", card: BRUISE, to: "discard" }])]),
    triggers: [],
  },
  {
    id: DEBTOR, name: "Debtor", acts: [1], role: "minion", hp: 8,
    pattern: always("shove", "Shove", [attack(4)]),
    triggers: [],
  },
];

export const enemies: readonly EnemyDef[] = [...sampleEnemies, ...provisionalEnemies];
