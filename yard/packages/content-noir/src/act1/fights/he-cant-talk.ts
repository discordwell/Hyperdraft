// He Can't Talk With His Jaw Broke (fights.md 10): bring Skeets Marsh down to where he talks, and stop. The biggest
// number in your hand is the wrong one. A pal of his walks in as your first turn ends, and with him there to hear it Skeets
// says nothing.

import type { Condition } from "@yard/core";
import { caseId, enemyId, flagId, leadId } from "@yard/core";
import { action, attack, cycle, deed, gainBlock, rewritten, says, setFlag, step, symbols, together, wave } from "../../dsl.ts";
import { GOON, MUGGER } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const SKEETS = enemyId("skeets_marsh");
const CASE = caseId("he_cant_talk");
const TALKS = "get_him_talking";
const TALKED = flagId("skeets_talked");
/** So little health, and he talks. */
const LOW = 8;

const stands: Condition = { cond: "compare", of: { count: "enemiesNamed", enemy: SKEETS }, atLeast: 1 };
const onHisLast: Condition = { cond: "compare", of: { count: "deed" }, exactly: 1 };

export const heCantTalk: Fight = {
  enemies: [{
    id: SKEETS, name: "Skeets Marsh", named: true, acts: [1], role: "minion", hp: 40, triggers: [],
    pattern: cycle([], [action("not_the_face", "Not the Face", [gainBlock(6)]), action("skeets_knife", "The Knife", [attack(9)], "knife")]),
  }],
  flags: [{ id: TALKED, meaning: "Skeets Marsh talked." }],
  case: {
    id: CASE, name: "He Can't Talk With His Jaw Broke", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`He talks at ${LOW} health or less, with no pal of his there to hear it. He can't talk at none.`, `Alone, on 1 to ${LOW} health`, { pic: "heart", n: `1–${LOW}` }, {
      rule: { id: "once_gone", who: SKEETS, step: TALKS, to: rewritten("Carry him out of there", [symbols(5, "boot", "key")]) },
    }),
    place: { plate: "bg/case/he_cant_talk", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(SKEETS)],
    waves: [wave([slot(GOON)], 2), wave([slot(MUGGER)], 5)],
    scene: { name: "The Boiler Room", pattern: null },
    beats: [together(step(TALKS, "Get him talking", [symbols(8, "lips", "book"), deed(`Skeets Marsh left alone, on 1 to ${LOW} health, as your turn ends`, `1\u2013${LOW}`, { did: "leaves", enemy: SKEETS, atMost: LOW, alone: true })], { at: 0.4, pose: "lips" }))],
    optional: null, rival: null, onClose: [{ op: "if", cond: stands, then: [setFlag(TALKED)], else: [] }], followUps: [],
    pays: [
      { when: [stands, onHisLast], says: "He talks on exactly 1 health", mark: { pic: "heart", just: 1, words: true }, gold: { min: 32, max: 40 }, card: true },
      { when: [stands], says: "He talks on more", mark: { pic: "heart", atLeast: 2, words: true }, gold: { min: 12, max: 20 }, card: true },
      { when: [], says: "He's out cold", mark: { pic: "heart", just: 0, words: true }, gold: { min: 12, max: 20 }, card: false },
    ],
  },
  lead: {
    id: leadId("a1_he_cant_talk"), act: 1, kind: "pool", title: "He Can't Talk With His Jaw Broke",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Skeets Marsh drives the car that's been after your redhead. He's hiding in our boiler room.", by: "bust/housekeeper" },
  where: { district: "flats", spot: [0.1, 0.57] },
  close: {
    speaker: "bust/housekeeper", knows: ["laundry", "street"],
    // Carried out cold, he has said nothing.
    cracked: [],
    swap: [{ when: [{ cond: "flag", flag: TALKED, set: true }], then: { cracked: ["It's a gray Packard, he says, and he never saw the man who pays him."] } }],
    hands: {},
  },
  comes: { channel: "door", circles: ["laundry", "street"] },
};
