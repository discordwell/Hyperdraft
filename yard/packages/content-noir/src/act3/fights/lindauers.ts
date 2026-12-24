// After Hours at Lindauer's (docs/yard/four-dollars/fights.md, 63): three mannequins who only move while nobody looks. A lens
// holds one of them for a turn and does nothing for the case, so when to look, and at whom, is the fight.

import type { ActionDef, EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, also, asksMore, attack, cycle, inOrder, onTheCase, says, step, symbols, wave } from "../../dsl.ts";
import { GETS_UP } from "../enemies.ts";

const CASE = caseId("after_hours_at_lindauers");
const DUMMY = enemyId("window_dummy");

/** How many steps off they stand as the night begins. */
const STEPS = 2;
const nearer = action("comes_a_step_nearer", "Comes a Step Nearer", []);
/** Whoever takes his last step shows it with the step: the blow is seen a whole turn before it lands. */
const swing: ActionDef = { ...action("has_you_by_the_lapels", "Has You by the Lapels", [attack(16)], "reach"), ahead: true };
const stiff = action("stands_stiff", "Stands Stiff", []);

const people: readonly EnemyDef[] = [
  {
    // Which of the three he makes is the room's to say (mechanics case/rooms/act3/stiff.ts).
    id: DUMMY, name: "Mannequin", acts: [3], role: "hitter", hp: 80, getsUp: GETS_UP, triggers: [],
    pattern: { actions: [nearer, swing, stiff], opener: [], then: { kind: "cycle", order: [nearer.id] }, swaps: [], ruled: true },
  },
];

/** The one who does not come for you: he is in your way, and has an arm out. What he hits for comes to what the others' one long reach does, a turn at a time. */
const IN_THE_DOOR = enemyId("dummy_in_the_door");
const inTheWay: EnemyDef = {
  id: IN_THE_DOOR, name: "The One in the Doorway", named: true, acts: [3], role: "hitter", hp: 80, getsUp: GETS_UP, triggers: [],
  pattern: also(cycle([], [onTheCase("lens", action("stands_in_the_doorway", "Stands in the Doorway", [attack(12), asksMore(2)], "reach")), action("puts_an_arm_out", "Puts an Arm Out", [attack(5)], "reach")]), stiff),
};

export const lindauers: Fight = {
  kase: {
    id: CASE, name: "After Hours at Lindauer's", act: 3, tier: "normal", street: false,
    mech: says("They step nearer every turn. Each lens you spend on the case holds one still; a scry holds all, the doorway too.", "A lens on the case holds one", { pic: "steps_off" }, { rule: { id: "stiff", steps: STEPS, nearer: nearer.id, swing: swing.id, stiff: stiff.id } }),
    place: { plate: "bg/case/after_hours_at_lindauers", mirror: true, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(DUMMY), slot(DUMMY), slot(IN_THE_DOOR)],
    // Two more come out of the window while you are at the gate.
    waves: [wave([slot(DUMMY), slot(DUMMY)], 3)],
    scene: { name: "The Street Windows", pattern: null },
    beats: inOrder(
      step("the_night_gate", "The night gate", [symbols(6, "key", "boot")], { at: 0.16, pose: "boot", faces: "left", subject: { thing: "the night gate", at: 0.06 } }),
      step("through_housewares", "Through Housewares", [symbols(6, "boot", "lips")], { at: 0.32, pose: "boot" }),
    ),
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: [...people, inTheWay],
  leads: [
    {
      def: { id: leadId("a3_63_after_hours_at_lindauers"), act: 3, kind: "pool", title: "After Hours at Lindauer's", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "Somebody keeps moving the dummies in Lindauer's window. Yesterday one of them had my coat on.",
      by: "bust/nightbird",
      story: { channel: "phone", circles: ["lantern"] },
    },
  ],
  spot: { district: "lantern_row", spot: [0.5, 0.42] },
  story: {
    speaker: "bust/nightbird", knows: ["lantern"],
    cracked: [],
    hands: {},
  },
};
