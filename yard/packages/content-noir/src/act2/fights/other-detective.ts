// The Other Detective (docs/yard/four-dollars/fights.md, 38): Miss Vera Toole wants the same three answers, and she is
// quicker. She cannot be hit; she can be paid to sit a turn out. Her last box filled, the case is hers and pays nothing.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { actionId, caseId, enemyId, leadId, trial } from "@yard/core";
import { action, advance, cycle, says, step, stoppedBy, symbols, together, wave } from "../../dsl.ts";
import { TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";

const OTHER_DETECTIVE = caseId("the_other_detective");
const VERA = enemyId("miss_vera_toole");

/** Her boxes: two a turn from turn 2, so the case is hers as turn 3 ends if nobody pays her. */
const BOXES = trial("toole") ? 6 : 4;
/** What she takes to sit a turn out, and how much dearer each time makes the next. */
const PRICE = { gold: 10, more: 5 } as const;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  {
    id: VERA, name: "Miss Vera Toole", acts: [2], role: "rival", hp: 60, named: true, triggers: [], untouchable: true,
    traits: [{ id: "not_yours_to_hit", name: "Not yours to hit", says: "No card of yours touches her." }],
    pattern: cycle([], [stoppedBy(PRICE, action("gets_an_answer", "Gets an Answer", [advance(2)]))]),
  },
];

export const otherDetective: Fight = {
  kase: {
    id: OTHER_DETECTIVE, name: "The Other Detective", act: 2, tier: "normal", street: false,
    mech: says(trial("toole") ? `Six boxes, and the case is hers. $${PRICE.gold} and she sits a turn out, $${PRICE.more} more each time.` : `Four boxes, and the case is hers. $${PRICE.gold} and she sits a turn out, $${PRICE.more} more each time.`, "Four boxes, and it is hers", { pic: "meter" }),
    place: { plate: "bg/case/the_other_detective", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [trial("toole") ? { ...slot(VERA), hardAtIt: actionId("gets_an_answer") } : slot(VERA), slot(TORPEDO)],
    waves: [wave([slot(TORPEDO)], 3)],
    scene: { name: "Room 512", pattern: null },
    beats: [
      together(
        step("the_bellhops_story", "The bellhop's story", [symbols(3, "lens", "lips")], { at: 0.32, pose: "lips" }),
        step("the_register", "The register", [symbols(3, "lens", "book")], { at: 0.22, pose: "book" }),
        step("the_connecting_door", "The connecting door", [symbols(3, "boot", "key")], { at: 0.42, pose: "key", subject: { thing: "the connecting door", at: 0.53 } }),
      ),
    ],
    optional: null,
    rival: { name: "Miss Toole", meter: BOXES, advancedBy: [VERA], result: [{ op: "getOut" }] },
    onClose: [], followUps: [], goldTimes: 2,
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a2_38_the_other_detective"), act: 2, kind: "pool", title: "The Other Detective", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: OTHER_DETECTIVE }, reads: [] },
      says: "Room 512 wants a detective. There's a lady one up there already.",
      by: "bust/night_man",
      story: { channel: "door", circles: ["flats", "precinct"] },
    },
  ],
  spot: { district: "lantern_row", spot: [0.57, 0.55] },
  story: {
    speaker: "bust/night_man", knows: ["flats", "precinct"],
    cracked: [],
    unpaid: ["The lady got it."],
    hands: {},
  },
};
