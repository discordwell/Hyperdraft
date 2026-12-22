// Dead Letter Office (docs/yard/four-dollars/fights.md, 68): nothing is lost there, so what you Exhaust is back in your
// hand next turn. The card you were keeping for the last wave can be played tonight, and tomorrow, and the day after.

import type { EnemyDef } from "@yard/core";
import { cardId, caseId, enemyId, leadId } from "@yard/core";
import { GROWS, slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { always, attack, says, step, symbols, together, wave } from "../../dsl.ts";
import { GETS_UP } from "../enemies.ts";

const CASE = caseId("dead_letter_office");
const LOOM = enemyId("dedrick_loom");
const SORTER = enemyId("night_sorter");

/** What every card that has come back adds to his stamp. */
const EACH = 3;

const people: readonly EnemyDef[] = [
  { id: LOOM, name: "Dedrick Loom", named: true, acts: [3], role: "bruiser", hp: 150, getsUp: GETS_UP, triggers: [], pattern: always("stamps_it_returned", "Stamps It Returned", [attack(20)], "club") },
  { id: SORTER, name: "Sorter", acts: [3], role: "minion", hp: 55, getsUp: GETS_UP, triggers: [], pattern: always("sorts_you", "Sorts You", [attack(11)], "fist") },
];

export const deadLetterOffice: Fight = {
  kase: {
    id: CASE, name: "Dead Letter Office", act: 3, tier: "normal", street: false,
    mech: says(`What you Exhaust comes back to your hand next turn. Each one makes Loom hit ${EACH} harder.`, `Exhausted cards come back: Loom +${EACH} each`, { rule: { id: "returned", who: LOOM, each: EACH, letter: cardId("burn_the_letter") } }),
    grows: GROWS,
    place: { plate: "bg/case/sorkin_writes_everything_down", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: LOOM }, says: "This one's yours, Mr. Sloane. It keeps coming back." },
    people: [],
    enemies: [slot(LOOM), slot(SORTER)],
    waves: [wave([slot(SORTER)], 4)],
    scene: { name: "The Sorting Room", pattern: null },
    beats: [
      together(
        // 7 on Hard.
        step("return_to_sender", "Return to sender", [symbols(6, "lips", "book")], { at: 0.2, pose: "book" }),
        step("the_pigeonhole", "The pigeonhole with your name on it", [symbols(6, "key", "lens")], { at: 0.3, pose: "key" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_68_dead_letter_office"), act: 3, kind: "pool", title: "Dead Letter Office", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "I wrote my brother in 1911. The letter came back yesterday, opened. He's been dead since 1909.",
      by: "bust/neighbor",
      story: { channel: "door", circles: ["flats"] },
    },
  ],
  spot: { district: "narrows", spot: [0.08, 0.74] },
  story: {
    speaker: "bust/neighbor", knows: ["flats"],
    cracked: ["There were nineteen more, all from him. I'm reading one a night."],
    passed: ["The mail came this morning. It's all for you, Mr. Sloane."],
    hands: {},
  },
};
