// Yes or No, Mr. Sloane (docs/yard/four-dollars/fights.md, 33): the company's counsel has you in the witness box. A plain
// card is worth two there, and every different thing you say makes him shout louder.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { actionId, caseId, enemyId, leadId, trial } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { eliteTake } from "../../act1/cases.ts";
import { action, always, attack, cycle, defeat, inOrder, onHard, says, saysOnHard, step, symbols, wave } from "../../dsl.ts";
import type { Fight } from "../fight.ts";

const YES_OR_NO = caseId("yes_or_no");
const ROOKE = enemyId("alden_rooke");
const DEPUTY = enemyId("court_deputy");

/** What he hits for, and what each different symbol you spend puts on it. */
const EACH = 6;
const EACH_ON_HARD = 8;
const rule = (each: number): CaseRules => ({ says: { line: trial("rooke") ? `A card with one symbol counts twice. Rooke hits for ${each} for each different symbol you spend, the first turn too, and before the case closes.` : `A card with one symbol counts twice. Rooke hits for ${each}, and ${each} more for each different symbol you spend.`, short: "One symbol counts twice", sign: { pic: "fist", n: `+${each}` } }, rule: { id: "yes_or_no", enemy: ROOKE, each } });

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  { id: ROOKE, name: "Counselor Rooke", acts: [2], role: "elite", hp: 80, named: true, triggers: [], pattern: cycle([], [onHard([attack(EACH_ON_HARD)], action("the_question", "The Question", [attack(EACH)], "club"))]) },
  { id: DEPUTY, name: "Deputy", acts: [2], role: "minion", hp: 27, triggers: [], pattern: always("sit_down", "Sit Down", [attack(10)], "club") },
];

export const yesOrNo: Fight = {
  kase: {
    id: YES_OR_NO, name: "Yes or No, Mr. Sloane", act: 2, tier: "elite", street: false,
    mech: saysOnHard(rule(EACH), rule(EACH_ON_HARD)),
    place: { plate: "bg/case/yes_or_no", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [trial("rooke") ? { ...slot(ROOKE), hardAtIt: actionId("the_question") } : slot(ROOKE)],
    waves: [wave([slot(DEPUTY)], 3), wave([slot(DEPUTY)], 5)],
    scene: { name: "The Inquest", pattern: null },
    beats: inOrder(
      step("what_did_you_see", "What did you see", [symbols(7, "lens", "book"), defeat(ROOKE)], { at: 0.18, pose: "lens" }),
      step("who_told_you", "Who told you to say that", [symbols(6, "lips", "boot"), defeat(ROOKE)], { at: 0.3, pose: "lips", names: ROOKE }),
    ),
    optional: null, rival: null, onClose: [eliteTake], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a2_33_yes_or_no"), act: 2, kind: "elite", title: "Yes or No, Mr. Sloane", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: YES_OR_NO }, reads: [] },
      says: "There's an inquest on the men who died at Number Nine. Counselor Rooke asks the questions for the company.",
      by: "bust/desk_sergeant",
      story: { channel: "paper" },
    },
  ],
  spot: { district: "crown_hill", spot: [0.66, 0.2] },
  story: {
    speaker: "bust/desk_sergeant", head: "bust/alden_rooke", knows: ["hill", "precinct"],
    cracked: ["Death by company negligence. The coroner read it out twice."],
    hands: {},
  },
};
