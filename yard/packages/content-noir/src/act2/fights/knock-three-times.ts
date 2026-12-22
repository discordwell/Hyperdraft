// Knock Three Times (docs/yard/four-dollars/fights.md, 42): the alley door of a blind pig wants three knocks and won't say
// which. Every symbol you pitch is one knock; a wrong one is crossed off, and the man on the step likes it less each time.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { SYMBOLS, caseId, enemyId, leadId } from "@yard/core";
import { always, attack, inOrder, says, step, symbols, wave } from "../../dsl.ts";
import type { Fight } from "../fight.ts";

const KNOCK = caseId("knock_three_times");
const DOORMAN = enemyId("the_owls_doorman");

/** What each wrong knock puts on his swing. */
const NOISE = 2;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const knock = (key: string, name: string, at: number) => step(key, name, [symbols(1, ...(SYMBOLS as readonly [(typeof SYMBOLS)[number], ...(typeof SYMBOLS)[number][]]))], { at, pose: "key" });

const people: readonly EnemyDef[] = [
  { id: DOORMAN, name: "Bouncer", acts: [2], role: "blocker", hp: 34, triggers: [], pattern: always("keep_it_down", "Keep It Down", [attack(10)], "fist") },
];

export const knockThreeTimes: Fight = {
  kase: {
    id: KNOCK, name: "Knock Three Times", act: 2, tier: "normal", street: false,
    mech: says(`One knock a turn, and the door won't say which. Each symbol you pitch is a try. A wrong one is crossed off, and he hits ${NOISE} harder.`, "One knock a turn", { rule: { id: "knocks", enemy: DOORMAN, more: NOISE } }),
    place: { plate: "bg/case/two_drunks_swinging_act1", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: DOORMAN }, says: "Everybody who belongs here knows it, pal." },
    people: [],
    enemies: [slot(DOORMAN)],
    waves: [wave([slot(DOORMAN)], 5)],
    scene: { name: "The Owl's Alley", pattern: null },
    beats: inOrder(knock("the_first_knock", "One", 0.2), knock("the_second_knock", "Two", 0.24), knock("the_third_knock", "Three", 0.28)),
    optional: null, rival: null, onClose: [{ op: "heal", amount: 6 }], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a2_42_knock_three_times"), act: 2, kind: "pool", title: "Knock Three Times", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: KNOCK }, reads: [] },
      says: "There's a door in the alley behind my place. They changed the knock, and my husband's in there.",
      by: "bust/lottie",
      story: { channel: "door", circles: ["docks", "river"] },
    },
  ],
  spot: { district: "narrows", spot: [0.13, 0.65] },
  story: {
    speaker: "bust/lottie", knows: ["docks", "river"],
    cracked: ["He says he couldn't get out. They changed that knock too."],
    hands: {},
  },
};
