// The Undertaker (docs/yard/four-dollars/fights.md, 55): every man you beat goes to work for him. The tidy way to win a
// fight, clearing the room first, is the one that loses this one.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { eliteTake } from "../../act1/cases.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, always, attack, cycle, defeat, says, step, summon, symbols, together } from "../../dsl.ts";

const CASE = caseId("the_undertaker");
const CRALE = enemyId("amos_crale");
const BEARER = enemyId("pallbearer");

/** What he hits for, and what each man beaten in the room adds. */
const HITS = 10;
const A_HEAD = 6;
/** How many men carry a box. */
const BEARERS = 3;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  {
    // 150 on Hard.
    id: CRALE, name: "Amos Crale", named: true, acts: [3], role: "elite", hp: 136, getsUp: { after: 2, healthBps: 5000 }, triggers: [],
    pattern: always("takes_your_measure", "Takes Your Measure", [attack({ base: HITS, per: A_HEAD, of: { count: "beaten" } })], "club"),
  },
  { id: BEARER, name: "Pallbearer", acts: [3], role: "minion", hp: 48, triggers: [], pattern: always("puts_a_shoulder_in", "Puts a Shoulder In", [attack(8)], "fist") },
];

export const undertaker: Fight = {
  kase: {
    id: CASE, name: "The Undertaker", act: 3, tier: "elite", street: false,
    mech: says(`He hits for ${HITS}, and ${A_HEAD} more for every man you've beaten here.`, `+${A_HEAD} for each man beaten`),
    place: { plate: "bg/case/the_undertaker", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: CRALE }, says: "Forty-two long. Thank you, Mr. Sloane." },
    people: [],
    enemies: [slot(CRALE), slot(BEARER), slot(BEARER)],
    waves: [],
    scene: { name: "Crale and Sons", pattern: cycle([], [action("another_of_the_sons", "Another of the Sons", [summon(BEARER, 1, BEARERS)])]), at: { x: 0.42, lift: 0.5 } },
    beats: [
      together(
        step("the_register", "The register", [symbols(3, "lens", "book")], { at: 0.2, pose: "book" }),
        // 5 on Hard.
        step("the_one_thats_nailed_shut", "The one that's nailed shut", [symbols(4, "boot", "key")], { at: 0.38, pose: "force", subject: { thing: "the box that's nailed shut", at: 0.49 } }),
        step("defeat_crale", "Defeat Amos Crale", [defeat(CRALE)], { at: 0.36, pose: "boot" }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_55_the_undertaker"), act: 3, kind: "elite", title: "The Undertaker", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "Crale and Sons buried nine of mine this month, Augie. I only sent them seven. And he never had any sons.",
      by: "bust/doc",
      pin: "bust/doc",
      story: { channel: "tag" },
    },
  ],
  spot: { district: "narrows", spot: [0.18, 0.8] },
  story: {
    speaker: "bust/doc", head: "bust/amos_crale", knows: ["morgue", "docks"],
    cracked: ["The two extra were alive when he nailed them in. They're sitting in my kitchen."],
    hands: {},
  },
};
