// Taken for a Ride (fights.md 22): the back seat of a Packard, a man on each side of you. Grab the wheel, and everybody in
// the car gets hurt, you too, and your Block counts. Or talk the driver round. With nobody driving, the car hits
// something every turn.

import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, attack, cycle, rewritten, says, step, symbols, together, wave } from "../../dsl.ts";
import { GOON, MUGGER } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const LESTER = enemyId("lester");
const STITCH = enemyId("stitch");
const LOU = enemyId("deaf_lou");
const CASE = caseId("taken_for_a_ride");
const TALK = "talk_the_driver_round";

/** What the car does to everybody in it. */
const HURTS = 18;

export const takenForARide: Fight = {
  enemies: [
    {
      id: LESTER, name: "Lester", named: true, acts: [1], role: "minion", hp: 24, triggers: [],
      traits: [{ id: "at_the_wheel", name: "At the wheel", says: `Put him down and nobody is driving: ${HURTS} to everyone in the car, you too, as each of your turns ends.` }],
      pattern: cycle([], [action("just_drives", "Just Drives", [])]),
    },
    { id: STITCH, name: "Stitch", named: true, acts: [1], role: "bruiser", hp: 28, triggers: [], pattern: cycle([], [action("elbow", "Elbow", [attack(5)], "fist")]) },
    { id: LOU, name: "Deaf Lou", named: true, acts: [1], role: "bruiser", hp: 28, triggers: [], pattern: cycle([], [action("other_elbow", "The Other Elbow", [attack(5)], "fist")]) },
  ],
  case: {
    id: CASE, name: "Taken for a Ride", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`Grab the wheel: ${HURTS} to everyone in the car. That's you as well. Your Block counts.`, `The wheel: ${HURTS} to everyone, you too`, {
      rule: { id: "the_wheel", driver: LESTER, hurts: HURTS, step: TALK, to: rewritten("Get to the brake", [symbols(4, "boot", "key")]) },
    }),
    // Turned round: the driver sits at the front, on the right.
    place: { plate: "bg/case/taken_for_a_ride", mirror: true, ways: [] },
    opening: { who: { by: "enemy", enemy: STITCH }, says: "Nice night for it." },
    people: [],
    enemies: [slot(STITCH), slot(LOU), slot(LESTER)],
    // Pier Six, and who is waiting there.
    waves: [wave([slot(MUGGER)], 6), wave([slot(GOON)], 7)],
    scene: { name: "The Back Seat", pattern: null },
    beats: [together(step(TALK, "Talk the driver round", [symbols(5, "lips", "book")], { at: 0.38, pose: "lips", subject: { thing: "Lester, at the wheel", at: 0.9 } }))],
    optional: { key: stepKey("grab_the_wheel"), name: "Grab the wheel", goal: symbols(3, "boot", "key"), reward: [{ op: "mech", id: "case", ev: "crash", n: HURTS }], does: `${HURTS} to everyone in the car, you too, and next time it asks 1 more` },
    rival: null, onClose: [], followUps: [],
  },
  lead: {
    id: leadId("a1_taken_for_a_ride"), act: 1, kind: "pool", title: "Taken for a Ride",
    lifespan: 3, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "There's a Packard at your curb with three men in it. They say you'll be glad of a ride, Mr. Sloane.", by: "bust/cobbler" },
  where: { district: "narrows", spot: [0.29, 0.83] },
  close: {
    speaker: "bust/cobbler", knows: ["street", "flats"],
    cracked: ["You came home on the streetcar? You left in a Packard."],
    passed: ["I heard that crash from my bench. I said to my wife, that's Mr. Sloane."],
    hands: {},
  },
  comes: { channel: "cobbler", circles: ["street", "docks"] },
};
