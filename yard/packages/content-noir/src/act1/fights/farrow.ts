// Fingers Farrow Wants Your Best (fights.md 5): as your turn ends he lifts the dearest card you left in your hand, and
// each one he holds makes him hit harder. He has the first off you with his handshake. Turn out his pockets and they all
// come back at once, for nothing, with something of somebody else's; beat him first, and you have only what was yours.

import { caseId, enemyId, leadId } from "@yard/core";
import { action, apply, attack, cycle, defeat, says, step, symbols, together, wave } from "../../dsl.ts";
import { GETS_READY, eliteTake } from "../cases.ts";
import { PICKPOCKET } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { slot } from "./fight.ts";

const FARROW = enemyId("fingers_farrow");
const CASE = caseId("fingers_farrow");

/** One of his two blows, and what each card he holds puts on it. */
const HIT = 5, EACH = 2;

const works = action("both_hands", "Both Hands", [attack({ base: HIT, per: EACH, of: { count: "taken" } }, 2)], "fist");

export const farrow: Fight = {
  enemies: [{
    id: FARROW, name: "Fingers", named: true, acts: [1], role: "elite", hp: 82, triggers: [],
    pattern: cycle([], [works]),
  }],
  case: {
    id: CASE, name: "Fingers Farrow Wants Your Best", act: 1, tier: "elite", street: false,
    grows: GETS_READY,
    mech: says(`He shook your hand, and has your dearest card. Each turn he takes another, and each makes him hit ${EACH} harder.`, "He takes your dearest", { rule: { id: "light_fingers", who: FARROW } }),
    place: { plate: "bg/case/fingers_farrow", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: FARROW }, says: "Put it there, pal. Ned Farrow. Say, you've got nice things." },
    people: [],
    enemies: [slot(FARROW)],
    waves: [wave([slot(PICKPOCKET)], 4)],
    scene: { name: "The Trolley Barn", pattern: null },
    beats: [
      together(step("which_car", "Which car he sleeps in", [symbols(3, "boot", "key"), defeat(FARROW)], { at: 0.3, pose: "boot", faces: "left", subject: { thing: "the car with its door open", at: 0.18 } })),
      together(
        step("his_pockets", "Turn out his pockets", [symbols(4, "lens", "key")], { at: 0.4, pose: "key", onFill: [apply("exposed", 2, { sel: "named", enemy: FARROW }), { op: "giveBack" }, { op: "reward", grant: { grant: "upgraded", n: 1 } }] }),
        step("beat_fingers", "Beat Fingers", [defeat(FARROW)], { at: 0.44, pose: "boot" }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake], followUps: [],
  },
  lead: {
    id: leadId("a1_fingers_farrow"), act: 1, kind: "elite", title: "Fingers Farrow Wants Your Best",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "There's a fella living in one of my cars. Every man on the line has been missing his watch since Easter.", by: "bust/motorman" },
  where: { district: "flats", spot: [0.33, 0.25] },
  close: {
    speaker: "bust/motorman", head: "bust/fingers_farrow", knows: ["street"],
    cracked: ["Car Eleven. Fourteen watches, one glove and my lunch. Keep whatever's left over, I don't want to know whose it was."],
    hands: {},
  },
  comes: { channel: "paper" },
};
