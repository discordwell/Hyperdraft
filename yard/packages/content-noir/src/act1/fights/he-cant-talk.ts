// He Can't Talk With His Jaw Broke (fights.md 10): bring Skeets Marsh down to where he talks, and stop. The biggest
// number in your hand is the wrong one. A pal of his walks in as your first turn ends, and with him there to hear it Skeets
// says nothing.

import type { Condition } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { action, attack, cycle, deed, gainBlock, rewritten, says, step, symbols, together, wave } from "../../dsl.ts";
import { GOON, MUGGER } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const SKEETS = enemyId("skeets_marsh");
const CASE = caseId("he_cant_talk");
const TALKS = "get_him_talking";
/** So little health, and he talks. */
const LOW = 8;

const stands: Condition = { cond: "compare", of: { count: "enemiesNamed", enemy: SKEETS }, atLeast: 1 };
const onHisLast: Condition = { cond: "compare", of: { count: "deed" }, exactly: 1 };

export const heCantTalk: Fight = {
  enemies: [{
    id: SKEETS, name: "Skeets Marsh", named: true, acts: [1], role: "minion", hp: 40, triggers: [],
    pattern: cycle([], [action("not_the_face", "Not the Face", [gainBlock(6)]), action("skeets_knife", "The Knife", [attack(9)], "knife")]),
  }],
  case: {
    id: CASE, name: "He Can't Talk With His Jaw Broke", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`He talks at ${LOW} health or less, with no pal of his there to hear it. He can't talk at none.`, `Leave him 1 to ${LOW} health, and nobody else`, {
      rule: { id: "once_gone", who: SKEETS, step: TALKS, to: rewritten("Carry him out of there", [symbols(5, "boot", "key")]) },
    }),
    place: { plate: "bg/case/he_cant_talk", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: SKEETS }, says: "Not the face. I drive with my face." },
    people: [],
    enemies: [slot(SKEETS)],
    waves: [wave([slot(GOON)], 2), wave([slot(MUGGER)], 5)],
    scene: { name: "The Boiler Room", pattern: null },
    beats: [together(step(TALKS, "Get him talking", [symbols(8, "lips", "book"), deed(`Skeets Marsh left alone, on 1 to ${LOW} health, as your turn ends`, `1\u2013${LOW}`, { did: "leaves", enemy: SKEETS, atMost: LOW, alone: true })], { at: 0.4, pose: "lips" }))],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: [stands, onHisLast], says: "He talks, with 1 health left", gold: { min: 32, max: 40 }, card: true },
      { when: [stands], says: "He talks", gold: { min: 12, max: 20 }, card: true },
      { when: [], says: "He's out cold", gold: { min: 12, max: 20 }, card: false },
    ],
  },
  lead: {
    id: leadId("a1_he_cant_talk"), act: 1, kind: "pool", title: "He Can't Talk With His Jaw Broke",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Skeets Marsh drove the car that took her. He's hiding in our boiler room. He'll talk, if you leave him something to talk with.", by: "bust/housekeeper" },
  where: { district: "flats", spot: [0.1, 0.57] },
  close: {
    speaker: "bust/housekeeper", knows: ["laundry", "street"],
    cracked: ["He talked. My girls could hear it over the mangles. A gray car, a blanket, and he never saw who paid."],
    passed: ["You knocked it clean out of him. He's got a face like a dropped pie, and nobody's getting a word through it."],
    hands: {},
  },
  comes: { channel: "door", circles: ["laundry", "street"] },
};
