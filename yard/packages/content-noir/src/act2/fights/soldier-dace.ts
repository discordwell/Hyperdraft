// Soldier Dace (docs/yard/four-dollars/fights.md, 31): a heavyweight who feels one punch a turn, because of what is in his
// water bottle. Somebody has to find out what it is, and then somebody has to tell him.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { eliteTake } from "../../act1/cases.ts";
import { action, always, apply, attack, cycle, defeat, gainBlock, inOrder, says, self, step, symbols } from "../../dsl.ts";
import type { Fight } from "../fight.ts";

const SOLDIER_DACE = caseId("soldier_dace");
export const DACE = enemyId("soldier_dace");
const SWEETS = enemyId("sweets_malloy");
export const TELL_HIM = stepKey("tell_him_so");

/** What every hit after your first does to him, and what his manager's sponge is worth. */
const AFTER = 1;
const SPONGE = 8;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  {
    // 88 on Hard by day 2, 176 from day 9.
    id: DACE, name: "Soldier Dace", acts: [2], role: "elite", hp: 80, named: true, triggers: [],
    pattern: cycle([], [
      action("the_left", "The Left, Twice", [attack(8, 2)], "fist"),
      action("the_right", "The Right", [attack(22)], "fist"),
      action("ties_you_up", "Ties You Up", [gainBlock(12), apply("grit", 3, self)]),
    ]),
  },
  {
    id: SWEETS, name: "Sweets Malloy", acts: [2], role: "support", hp: 27, named: true, triggers: [],
    pattern: always("sponge", "Sponge and Bottle", [{ op: "mend", amount: SPONGE, target: { sel: "named", enemy: DACE } }]),
  },
];

export const soldierDace: Fight = {
  kase: {
    id: SOLDIER_DACE, name: "Soldier Dace", act: 2, tier: "elite", street: false,
    mech: says(`After your first hit on him in a turn, every other hit does ${AFTER}.`, "He feels one hit a turn", { rule: { id: "one_blow", enemy: DACE, after: AFTER, until: TELL_HIM } }),
    place: { plate: "bg/case/soldier_dace", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: DACE }, says: "One at a time. That's the rules." },
    people: [],
    enemies: [slot(DACE), slot(SWEETS)],
    waves: [],
    scene: { name: "Kessler's Gym", pattern: null },
    beats: inOrder(
      step("the_water_bottle", "What's in the water bottle", [symbols(3, "lens", "book"), defeat(DACE)], { at: 0.18, pose: "lens" }),
      step(TELL_HIM, "Tell him so", [symbols(4, "lips", "boot"), defeat(DACE)], { at: 0.3, pose: "lips", names: DACE, line: { who: { by: "enemy", enemy: DACE }, says: "Sweets? You said it was vitamins." } }),
      step("beat_soldier_dace", "Beat Soldier Dace", [defeat(DACE)], { at: 0.36, names: DACE }),
    ),
    optional: null, rival: null, onClose: [eliteTake], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a2_31_soldier_dace"), act: 2, kind: "elite", title: "Soldier Dace", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: SOLDIER_DACE }, reads: [] },
      says: "Soldier Dace hasn't felt a punch since spring. His brother wants to know what they give him.",
      by: "bust/vendor",
      story: { channel: "door" },
    },
  ],
  spot: { district: "flats", spot: [0.1, 0.18] },
  story: {
    speaker: "bust/vendor", head: "bust/soldier_dace", knows: ["flats", "precinct"],
    cracked: ["He sat down and said ow. He looked real pleased about it."],
    hands: {},
  },
};
