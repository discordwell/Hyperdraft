// Three Minutes with Victor (fights.md 7): he is a bear, and he squeezes whatever pushes back. Block the paw, drop your
// guard for the hug, and hit him while he is open.

import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { action, allEnemies, apply, attack, cycle, defeat, says, self, step, symbols, together } from "../../dsl.ts";
import { GETS_READY, eliteTake } from "../cases.ts";
import type { Fight } from "./fight.ts";
import { slot } from "./fight.ts";

const VICTOR = enemyId("victor");
const BIXBY = personId("colonel_bixby");
const CASE = caseId("three_minutes_with_victor");

const HUG = { base: 6, per: 2, open: 2 } as const;

const paw = action("the_paw", "The Paw", [attack(14)], "fist");
const bothPaws = action("both_paws", "Both Paws", [attack(9, 2)], "fist");
const hug = action("the_hug", "The Hug", [attack({ base: HUG.base, per: HUG.per, of: { count: "block" } }), apply("exposed", HUG.open, self)], "reach");

export const victor: Fight = {
  enemies: [{ id: VICTOR, name: "Victor", acts: [1], role: "elite", hp: 100, triggers: [], getsUp: { after: 2, healthBps: 5000 }, pattern: cycle([paw, hug, paw, hug], [bothPaws, hug]) }],
  people: [{ id: BIXBY, name: "Colonel Bixby" }],
  case: {
    id: CASE, name: "Three Minutes with Victor", act: 1, tier: "elite", street: false,
    // He is a bear on any day: half of him at the least.
    grows: { ...GETS_READY, healthBps: [5000, 10000] },
    mech: says(`The bear hugs for ${HUG.base}, and twice your Block.`, `Hug: ${HUG.base} + 2 x your Block`),
    place: { plate: "bg/case/three_minutes_with_victor", mirror: false, ways: [] },
    opening: { who: { by: "person", person: BIXBY }, says: "He likes you." },
    people: [{ who: BIXBY, at: 0.08 }],
    enemies: [slot(VICTOR)],
    waves: [],
    scene: { name: "Winter Quarters", pattern: null },
    beats: [
      together(
        step("beat_victor", "Beat Victor", [defeat(VICTOR)], { at: 0.34 }),
        step("under_his_straw", "What's under his straw", [symbols(4, "lens", "key")], { at: 0.28, pose: "lens" }),
      ),
    ],
    optional: { key: stepKey("the_honey_cake"), name: "The honey cake", goal: symbols(3, "lips", "key"), reward: [{ op: "changeIntent", target: allEnemies, to: "hesitate" }, { op: "reward", grant: { grant: "more", of: "relics", n: 1 } }] },
    rival: null, onClose: [eliteTake], followUps: [],
  },
  lead: {
    id: leadId("a1_three_minutes_with_victor"), act: 1, kind: "elite", title: "Three Minutes with Victor",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Ten dollars to any man who goes three minutes with the bear. The last man left his satchel under the straw.", by: "bust/cobbler" },
  where: { district: "narrows", spot: [0.19, 0.86] },
  close: {
    speaker: "bust/cobbler", head: "bust/victor", knows: ["docks", "street"],
    cracked: ["He sat down on his own, they tell me. Nobody hurt him. The Colonel slept through the whole thing."],
    hands: {},
  },
  comes: { channel: "paper" },
};
