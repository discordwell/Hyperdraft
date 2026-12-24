// Visiting Hours (fights.md 17): two men with flowers have come to finish a patient, and they need the ward asleep.
// Cards played are noise, and noise is what keeps them off you.

import type { Condition } from "@yard/core";
import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { action, apply, attack, cycle, deed, gainBlock, says, self, step, symbols, together, wave } from "../../dsl.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const VISITOR = enemyId("visitor");
/** In bed nine, whom they have come for. */
const FRANKIE = personId("frankie");
const CASE = caseId("visiting_hours");

/** So many noisy turns wake the ward. */
const TURNS = 3;
/** You played more cards this turn than there are of them (mechanics rooms/act1/ward.ts reads the same). */
const NOISY: Condition = { cond: "busy" };

export const visitingHours: Fight = {
  enemies: [{
    id: VISITOR, name: "Visitor", acts: [1], role: "bruiser", hp: 24, triggers: [],
    pattern: cycle([], [action("the_flowers", "The Flowers", [{ op: "if", cond: NOISY, then: [gainBlock(6)], else: [attack(7), apply("grit", 1, self)] }], "knife")]),
  }],
  people: [{ id: FRANKIE, name: "Frankie" }],
  case: {
    id: CASE, name: "Visiting Hours", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says("Play more cards in a turn than there are of them, and they stand still.", "Make a noise", { rule: { id: "ward" } }),
    place: { plate: "bg/case/visiting_hours", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: VISITOR }, says: "Family." },
    people: [{ who: FRANKIE, at: { x: 0.1, lift: 0.05 } }],
    enemies: [slot(VISITOR), slot(VISITOR)],
    waves: [wave([slot(VISITOR)], 3)],
    scene: { name: "Ward C", pattern: null },
    beats: [together(step("wake_the_ward", "Wake the ward", [symbols(8, "lips", "boot"), deed(`${TURNS} noisy turns`, "noise", { did: "rule" }, TURNS)], { at: 0.3, pose: "lips" }))],
    optional: { key: stepKey("what_frankie_saw"), name: "What Frankie saw", goal: symbols(3, "lens", "book"), reward: [{ op: "tip" }] },
    rival: null, onClose: [], followUps: [],
  },
  lead: {
    id: leadId("a1_visiting_hours"), act: 1, kind: "pool", title: "Visiting Hours",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Frankie in bed nine saw who drove that Packard. He's got visitors, with lilies, at two in the morning. He's got no family, Augie.", by: "bust/doc" },
  where: { district: "narrows", spot: [0.46, 0.72] },
  close: {
    speaker: "bust/doc", knows: ["morgue", "docks"],
    cracked: ["Forty beds, and every one of them ringing for the nurse. They left the flowers. I put them in the sluice."],
    passed: ["Two more beds wanted, then. Bed nine slept through it."],
    hands: {},
  },
  comes: { channel: "phone", circles: ["morgue", "docks"] },
};
