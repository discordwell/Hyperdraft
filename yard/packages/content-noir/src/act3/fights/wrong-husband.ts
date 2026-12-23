// The Wrong Husband (docs/yard/four-dollars/fights.md, 61): two of the same man at one supper table, and whatever lands
// on one lands on both. A strong hand is the danger here until the wrong one stands up alone, and then it is the answer.

import type { Condition, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import type { Fight } from "../../act2/fight.ts";
import { MRS_SABO_PERSON } from "../../act2/people.ts";
import { action, always, attack, cycle, defeat, fleeAll, says, step, summon, symbols, together, wave } from "../../dsl.ts";
import { MRS_SABO, owes } from "../../favors.ts";

const CASE = caseId("the_wrong_husband");
const JANOS = enemyId("janos_sabo");
const WRONG_ONE = enemyId("the_wrong_one");

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const none = (enemy: EnemyId): Condition => ({ cond: "compare", of: { count: "enemiesNamed", enemy }, atMost: 0 });

const people: readonly EnemyDef[] = [
  {
    id: JANOS, name: "Janos Sabo", acts: [3], role: "minion", hp: 100, shares: true, triggers: [],
    pattern: cycle([], [action("pass_the_salt", "Pass the Salt", [attack(11)], "fist")]),
  },
  { id: WRONG_ONE, name: "The Wrong One", acts: [3], role: "bruiser", hp: 90, triggers: [], pattern: always("turns_the_table_over", "Turns the Table Over", [attack(22)], "reach") },
];

export const wrongHusband: Fight = {
  kase: {
    id: CASE, name: "The Wrong Husband", act: 3, tier: "normal", street: false,
    mech: says("What lands on one lands on both. Drop them both, and Mrs. Sabo is a widow.", "One's hurt is both's"),
    place: { plate: "bg/case/the_wrong_husband", mirror: false, ways: [] },
    opening: { who: { by: "person", person: MRS_SABO_PERSON }, says: "They both take sugar. They both know my mother's name." },
    people: [{ who: MRS_SABO_PERSON, at: { x: 0.06, lift: 0.05 }, figure: "person.mrs_sabo_supper" }],
    enemies: [slot(JANOS), slot(JANOS)],
    // With both men down he gets up as himself, so a widow's supper is no way out of the fight.
    waves: [wave([slot(WRONG_ONE)], null)],
    scene: { name: "Supper at the Sabos'", pattern: null },
    beats: [
      together(
        step("what_only_he_would_know", "Ask what only he would know", [symbols(3, "lens", "lips")], { at: 0.32, pose: "lips" }),
        step("the_window_behind_him", "Look at the window behind him", [symbols(3, "lens", "book")], { at: 0.3, pose: "look", subject: { thing: "the window", at: 0.54 } }),
      ),
      {
        onOpen: [summon(WRONG_ONE, 1, 1), fleeAll(JANOS)],
        line: { who: { by: "person", person: MRS_SABO_PERSON }, says: "That one. My Janos has a shadow." },
        steps: [step("the_wrong_one_goes_down", "Defeat the wrong one", [defeat(WRONG_ONE)], { at: 0.36, pose: "boot", onFill: [owes(MRS_SABO)] })],
      },
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: [{ cond: "passed" }, none(JANOS), none(WRONG_ONE)], says: "A widow", gold: 0, card: false },
      { when: [], says: "Not a widow", gold: { min: 20, max: 28 }, card: true },
    ],
  },
  enemies: people,
  people: [],
  leads: [
    {
      def: { id: leadId("a3_61_the_wrong_husband"), act: 3, kind: "pool", title: "The Wrong Husband", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "My husband came home from work tonight. An hour later he came home again. They're both at the table.",
      by: "bust/mrs_sabo",
      story: { channel: "door", circles: ["flats"] },
    },
  ],
  spot: { district: "flats", spot: [0.17, 0.5] },
  story: {
    speaker: "bust/mrs_sabo", knows: ["flats"],
    cracked: ["Sit. Eat. He's asked me three times whether you got enough."],
    passed: ["I had two husbands at supper. Get out of my kitchen."],
    hands: {},
  },
};
