// Down in the Third (fights.md 15): Kid Donnelly has been paid to lie down in the third round, and not in the second. Leave him one good
// turn's work, or tell him to win it. Out of it any other way, and the men who paid him come over the ropes.

import type { Condition } from "@yard/core";
import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { KID_DONNELLY } from "../../favors.ts";
import { action, anyOf, apply, attack, cycle, deed, fleeAll, rewritten, says, self, step, symbols, wave } from "../../dsl.ts";
import { GOON, MUGGER } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const KID = enemyId("kid_donnelly");
/** He owns part of the Kid, and has bought a hat on the third. */
const LASZLO = personId("mr_laszlo");
const CASE = caseId("down_in_the_third");
const THIRD = "down_in_round_three";
const WIN = "tell_him_to_win";
const ROUND = 3;

const done = (step: string): Condition => ({ cond: "stepDone", step: stepKey(step) });
const stands: Condition = { cond: "compare", of: { count: "enemiesNamed", enemy: KID }, atLeast: 1 };

const jabs = action("two_for_the_crowd", "Two for the Crowd", [attack(7, 2), apply("exposed", 2, self)], "fist");
const out = action("out_of_the_ring", "Climbs Out", [fleeAll(KID)]);

export const downInTheThird: Fight = {
  enemies: [{
    id: KID, name: "Kid Donnelly", named: true, acts: [1], role: "minion", hp: 40, triggers: [],
    pattern: cycle([jabs], [out]),
  }],
  case: {
    id: CASE, name: "Down in the Third", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`He falls in round ${ROUND} or it's no good. Round ${ROUND} is your turn ${ROUND}.`, `Round ${ROUND} is turn ${ROUND}`, {
      rule: { id: "once_gone", who: KID, step: WIN, to: rewritten("Out through the lockers", [symbols(6, "boot", "key")]), rounds: ROUND },
    }),
    place: { plate: "bg/case/soldier_dace", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: KID }, says: "Hit me where it shows, all right?" },
    people: [{ who: LASZLO, at: 0.08 }],
    enemies: [slot(KID)],
    waves: [wave([slot(MUGGER), slot(GOON)], null)],
    scene: { name: "The Ring at Kessler's Gym", pattern: null },
    beats: [
      anyOf(
        step(THIRD, "Put him down in the third", [deed(`Kid Donnelly down in round ${ROUND}`, `round ${ROUND}`, { did: "downOn", enemy: KID, turn: ROUND })], { at: 0.44, pose: "boot" }),
        step(WIN, "Tell him to win it", [symbols(7, "lips", "book")], { at: 0.4, pose: "lips" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: [done(THIRD)], says: "Down in the third", gold: { min: 32, max: 42 }, card: false },
      { when: [done(WIN), stands], says: "He wins it", gold: 0, card: false, owes: KID_DONNELLY },
      { when: [], says: "Any other way", gold: { min: 10, max: 14 }, card: false },
    ],
  },
  people: [{ id: LASZLO, name: "Mr. Laszlo" }],
  lead: {
    id: leadId("a1_down_in_the_third"), act: 1, kind: "pool", title: "Down in the Third",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Kid Donnelly's lying down for you Friday, in the third. Mr. Laszlo bought a hat on it. Forty dollars, and don't you hit him early.", by: "bust/cobbler" },
  where: { district: "flats", spot: [0.36, 0.33] },
  close: {
    speaker: "bust/cobbler", knows: ["street", "flats"],
    cracked: ["I had a dollar on that. I'm not saying which way."],
    passed: ["Laszlo's boys went out on the same stretcher. The Kid went out the window."],
    hands: {},
  },
  comes: { channel: "paper", circles: ["street", "flats"] },
};
