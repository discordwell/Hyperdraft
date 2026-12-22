// Two Undertakers (fights.md 16): two undertakers, one body, and each is paid by the head. Whoever is standing as it
// closes is who pays you, so every blow you land is a vote.

import type { Condition, EnemyId } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { action, attack, cycle, damage, says, step, symbols, together } from "../../dsl.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const PLUMB = enemyId("mr_plumb");
const OSGOOD = enemyId("mr_osgood");
const CASE = caseId("two_undertakers");

/** What they do to each other, and what they do to a man who touches the customer. */
const QUARREL = 8;
const HANDS_OFF = 7;

const stands = (enemy: EnemyId): Condition => ({ cond: "compare", of: { count: "enemiesNamed", enemy }, atLeast: 1 });
const down = (enemy: EnemyId): Condition => ({ cond: "compare", of: { count: "enemiesNamed", enemy }, atMost: 0 });
const at = (enemy: EnemyId) => ({ target: { sel: "named", enemy } }) as const;

export const undertakers: Fight = {
  enemies: [
    {
      id: PLUMB, name: "Mr. Plumb", named: true, acts: [1], role: "minion", hp: 28, triggers: [],
      pattern: cycle([], [action("cane_across_the_hat", "Cane Across the Hat", [damage(QUARREL, at(OSGOOD))], "club"), action("plumbs_hands_off", "Hands Off the Customer", [attack(HANDS_OFF)], "club")]),
    },
    {
      id: OSGOOD, name: "Mr. Osgood", named: true, acts: [1], role: "minion", hp: 36, triggers: [],
      pattern: cycle([], [action("receipt_book", "The Receipt Book", [damage(QUARREL, at(PLUMB))], "fist"), action("osgoods_hands_off", "County Property", [attack(HANDS_OFF)], "fist")]),
    },
  ],
  case: {
    id: CASE, name: "Two Undertakers", act: 1, tier: "normal", street: false,
    mech: says("Whoever is still standing takes the body, and pays you for it.", "Who is left pays you"),
    grows: GROWS,
    place: { plate: "bg/case/a_clean_pair_of_hands", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: PLUMB }, says: "I had his father." },
    people: [],
    enemies: [slot(PLUMB), slot(OSGOOD)],
    waves: [],
    scene: { name: "The Back Door of the Morgue", pattern: null },
    beats: [
      together(
        step("who_he_was", "Who he was", [symbols(3, "lens", "book")], { at: 0.2, pose: "lens" }),
        step("sign_for_him", "Sign for him", [symbols(3, "lips", "key")], { at: 0.3, pose: "lips" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: [stands(PLUMB), down(OSGOOD)], says: "Only Plumb standing", gold: 0, card: true },
      { when: [stands(OSGOOD), down(PLUMB)], says: "Only Osgood standing", gold: { min: 30, max: 40 }, card: false },
      { when: [stands(PLUMB), stands(OSGOOD)], says: "Both", gold: { min: 12, max: 18 }, card: true },
      { when: [], says: "Neither", gold: 10, card: false },
    ],
  },
  lead: {
    id: leadId("a1_two_undertakers"), act: 1, kind: "pool", title: "Two Undertakers",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "I've got two undertakers on my back step, Augie, and only the one body.", by: "bust/doc", pin: "bust/doc" },
  where: { district: "narrows", spot: [0.13, 0.74] },
  close: {
    speaker: "bust/doc", knows: ["morgue", "docks"],
    cracked: ["He's got his name back, and somebody's signed for him. That's more than most of them get."],
    passed: ["Two undertakers flat on my step. I'll need a third."],
    hands: {},
  },
  comes: { channel: "tag", circles: ["morgue", "docks"] },
};
