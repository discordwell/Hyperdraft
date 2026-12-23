// Grudge Night (docs/yard/four-dollars/fights.md, 67): every ordinary case this run that ended with everybody on the
// floor sends a man, and every man has a kid brother. The run writes this fight, and pays by the head for it.

import type { EnemyDef, EnemyId, EnemySlot, Grudges } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, cycle, says, step, symbols, together, wave } from "../../dsl.ts";

const CASE = caseId("grudge_night");
const BROTHER = enemyId("somebodys_brother");
const COUSIN = enemyId("somebodys_cousin");
const FRIEND = enemyId("somebodys_friend");

const OF: Grudges = { atLeast: 2, atMost: 8 };
const MEN = [BROTHER, COUSIN, FRIEND] as const;
/** The nth of them, who is there if the run made so many. */
const nth = (n: number): EnemySlot => ({ ...slot(MEN[(n - 1) % MEN.length]!), ifFists: n });
/** What a round costs, a symbol's worth of it; and what each of them had on him. */
const A_ROUND = 10;
const EACH = 9;

const man = (id: EnemyId, name: string, does: string, how: "fist" | "bottle" | "club"): EnemyDef => ({
  id, name, acts: [3], role: "minion", hp: 40, triggers: [], pattern: cycle([], [action(`${id}_remembers`, does, [attack(11)], how)]),
});

export const grudgeNight: Fight = {
  kase: {
    id: CASE, name: "Grudge Night", act: 3, tier: "normal", street: false,
    mech: says(`One man for every case you closed with fists. Each has a kid brother. Each takes 1 drink: ${A_ROUND} gold pays 1.`, "Each has a kid brother", { gold: { price: A_ROUND, onceEach: true }, rule: { id: "grudge", brother: "his kid brother", share: 0.5 } }),
    place: { plate: "bg/case/closing_time_at_the_anchor", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: BROTHER }, says: "You won't know me. You knew my brother, for about a minute." },
    people: [],
    enemies: [slot(BROTHER), slot(COUSIN), nth(3), nth(4), nth(5)],
    // Five is all the bar has room for.
    waves: [wave([nth(6), nth(7), nth(8)], 3)],
    scene: { name: "The Anchor, Closing Time", pattern: null },
    beats: [
      together(step("buy_the_house_a_round", "Buy the house a round", [symbols(10, "lips", "key")], { at: 0.24, pose: "lips" })),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "By the head", gold: 0, each: { gold: EACH, of: OF }, card: true }],
  },
  enemies: [man(BROTHER, "Somebody's Brother", "Remembers You", "fist"), man(COUSIN, "Somebody's Cousin", "Heard About You", "bottle"), man(FRIEND, "Somebody's Friend", "Was Told About You", "club")],
  leads: [
    {
      def: { id: leadId("a3_67_grudge_night"), act: 3, kind: "pool", title: "Grudge Night", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "There's men at the Anchor asking when you drink, mister. One for every fellow you ever put on a floor.",
      by: "bust/fulton_kid",
      story: { channel: "phone", circles: ["street"] },
    },
  ],
  spot: { district: "narrows", spot: [0.2, 0.7] },
  story: {
    speaker: "bust/fulton_kid", knows: ["street"],
    cracked: ["You bought them a drink? My uncle says you're all right now. He said a different word yesterday."],
    passed: ["That's all of them, and all their brothers. There's a cousin, but he says it's fine."],
    hands: {},
  },
};
