// The Breakwater Light (docs/yard/four-dollars/fights.md, 40): four men in a row and one lamp going round. You can hit the
// one it is on and he cannot swing; the ones in the dark can. It is on you as you walk in, and the keeper puts it back on
// you for a turn when you have hit one. A lens on the lamp holds it where it is.

import type { ActionDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, attack, cycle, inOrder, says, step, symbols } from "../../dsl.ts";
import type { Fight } from "../fight.ts";

const BREAKWATER_LIGHT = caseId("the_breakwater_light");
const CREWMAN = enemyId("breakwater_bootlegger");
const GUNMAN = enemyId("breakwater_torpedo");
const NYE = enemyId("captain_nye");

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const man = (id: EnemyId, name: string, hp: number, swing: ActionDef, named = false): EnemyDef => ({ id, name, acts: [2], role: "bruiser", hp, ...(named ? { named: true as const } : {}), triggers: [], pattern: cycle([], [swing]) });

const people: readonly EnemyDef[] = [
  man(CREWMAN, "Bootlegger", 26, action("throws_a_bottle", "Throws a Bottle", [attack(4)], "bottle")),
  man(GUNMAN, "Torpedo", 30, action("shoots_at_your_voice", "Shoots at Your Voice", [attack(3, 2)], "gun")),
  man(NYE, "Captain Nye", 44, action("the_boathook", "The Boathook", [attack(6)], "club"), true),
];

export const breakwaterLight: Fight = {
  kase: {
    id: BREAKWATER_LIGHT, name: "The Breakwater Light", act: 2, tier: "normal", street: false,
    mech: says("Only the man in the light can be hit, and he can't swing. It's on you first, and again when you've hit one: no hitting, and spend 1 card fewer. A lens on the lamp holds it.", "Hit one, and it turns on you", { rule: { id: "beam", keeper: NYE } }),
    place: { plate: "bg/case/the_breakwater_light", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: NYE }, says: "Mind the light. It's bad for a man's privacy." },
    people: [],
    enemies: [slot(CREWMAN), slot(GUNMAN), slot(NYE), slot(CREWMAN)],
    waves: [],
    scene: { name: "The Breakwater", pattern: null },
    beats: inOrder(
      step("the_boats_name", "The boat's name", [symbols(4, "lens", "book")], { at: 0.36, pose: "lens", subject: { thing: "the boat past the wall", at: 0.77 } }),
      step("the_lamp_room_door", "The lamp room door", [symbols(5, "key", "boot")], { at: 0.2, pose: "boot", faces: "left", subject: { thing: "the lamp room door", at: 0.1 } }),
    ),
    // Held for one turn, and open again the next (mechanics case/rooms/act2/beam.ts).
    optional: { key: stepKey("hold_the_lamp"), name: "Hold the lamp", goal: symbols(1, "lens"), reward: [], does: "the light stays on the man it is on, and off you, for a turn", asked: true },
    rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a2_40_the_breakwater_light"), act: 2, kind: "pool", title: "The Breakwater Light", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: BREAKWATER_LIGHT }, reads: [] },
      says: "Somebody's landing whisky under the breakwater light. The keeper says he hasn't noticed.",
      by: "bust/harbor_cop",
      story: { channel: "phone", circles: ["docks", "river"] },
    },
  ],
  spot: { district: "narrows", spot: [0.13, 0.81] },
  story: {
    speaker: "bust/harbor_cop", knows: ["docks", "river"],
    cracked: ["Two hundred cases, and he'd logged every one as fog."],
    hands: {},
  },
};
