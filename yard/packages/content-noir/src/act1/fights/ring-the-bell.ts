// Ring the Bell (fights.md 14): the high striker in Lakeside Park, and the strongman you have to hit. One blow of so
// much rings it and nothing smaller counts, so it is worth getting ready for: the better the blow, the better the prize.

import type { Condition } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { action, attack, cycle, deed, says, step, symbols, together, wave } from "../../dsl.ts";
import { GOON } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { slot } from "./fight.ts";

const MAGNUS = enemyId("great_magnus");
const CASE = caseId("ring_the_bell");

/** What rings it, and the two better prizes. */
const RINGS = 18, TWICE = 26, TOP = 34;
const blow = (atLeast: number): Condition => ({ cond: "compare", of: { count: "deed" }, atLeast });

const arm = action("with_the_arm", "Now with the Arm", [attack(7)], "fist");
const both = action("both_arms", "Now with Both", [attack(11)], "fist");

export const ringTheBell: Fight = {
  enemies: [{
    id: MAGNUS, name: "The Great Magnus", named: true, acts: [1], role: "bruiser", hp: 90, triggers: [],
    pattern: cycle([], [arm, arm, both]),
  }],
  case: {
    id: CASE, name: "Ring the Bell", act: 1, tier: "normal", street: false,
    mech: says(`One blow of ${RINGS} rings the bell. A better blow, a better prize: ${TWICE}, then ${TOP}.`, `One blow: ${RINGS}, ${TWICE} or ${TOP}`),
    place: { plate: "bg/case/ring_the_bell", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: MAGNUS }, says: "Is good! Now with the arm." },
    people: [],
    enemies: [slot(MAGNUS)],
    waves: [wave([slot(GOON)], 4), wave([slot(GOON)], 6)],
    scene: { name: "Lakeside Park", pattern: null },
    beats: [together(step("ring_the_bell", "Ring the bell", [symbols(7, "key", "boot"), deed(`one blow of ${RINGS} on Magnus`, `${RINGS}+`, { did: "blow", enemy: MAGNUS, atLeast: RINGS })], { at: 0.4, pose: "boot", subject: { thing: "the high striker", at: 0.52 } }))],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: [blow(TOP)], says: `A blow of ${TOP}`, gold: { min: 32, max: 40 }, card: true, relic: true },
      { when: [blow(TWICE)], says: `A blow of ${TWICE}`, gold: { min: 32, max: 40 }, card: true },
      { when: [], says: "Any other way", gold: { min: 12, max: 20 }, card: true },
    ],
  },
  lead: {
    id: leadId("a1_ring_the_bell"), act: 1, kind: "pool", title: "Ring the Bell",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Last week of the season out at Lakeside, and nobody's rung the bell since the Fourth. They've got a man standing on it.", by: "bust/fulton_kid" },
  where: { district: "narrows", spot: [0.48, 0.83] },
  close: {
    speaker: "bust/fulton_kid", knows: ["street"],
    cracked: ["You hear that? They heard that in Black Water. Take your prize, mister, take two."],
    passed: ["He's asleep. I guess that's the bell."],
    hands: {},
  },
  comes: { channel: "paper", circles: ["street"] },
};
