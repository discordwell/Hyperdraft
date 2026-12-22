// Bread over the Wall (docs/yard/four-dollars/fights.md, 44): the miners are sitting down behind the fence, and your coat is
// full of bread. While it is, your hand is too.

import type { CardDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { cardId, caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, attack, cycle, deed, face, inOrder, says, step, stoppedBy, symbols, wave } from "../../dsl.ts";
import { LOCAL_12 } from "../../favors.ts";
import { TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";
import { NELL } from "../people.ts";

const BREAD = caseId("bread_over_the_wall");
const GUARD = enemyId("gate_guard");
const LOAF = cardId("loaf_of_bread");
const ENOUGH = stepKey("over_the_wall");
const ALL = stepKey("every_loaf");

/** What is in the coat, and how much of it lets you go. */
const LOAVES = 5;
const FED = 3;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const loaf = face(0, [], ["unplayable", "exhaust"]);
const cards: readonly CardDef[] = [
  { id: LOAF, name: "Loaf of Bread", rarity: "special", archetype: "neutral", type: "skill", symbols: [], oneForm: true, base: { ...loaf, spent: [{ op: "mech", id: "case", ev: "over", n: 1 }] }, upgraded: { ...loaf, spent: [{ op: "mech", id: "case", ev: "over", n: 1 }] } },
];
const over = (n: number) => [deed(n === 1 ? "a loaf over the wall" : `${n} loaves over the wall`, "loaf", { did: "rule" }, n)] as const;

const guard: EnemyDef = {
  id: GUARD, name: "Gate Guard", acts: [2], role: "bruiser", hp: 24, triggers: [],
  traits: [{ id: "takes_a_loaf", name: "Takes a loaf", says: "Each time he swings he takes a loaf out of your hand. Beat him, and you have it back." }],
  pattern: cycle([action("whos_there", "Who's There?", [])], [stoppedBy({ symbol: "lips" }, action("hand_it_over", "Hand It Over", [attack(9)], "club"))]),
};

export const breadOverTheWall: Fight = {
  kase: {
    id: BREAD, name: "Bread over the Wall", act: 2, tier: "normal", street: false,
    mech: says(`You draw up to five, bread included. ${FED} loaves over and you may go.`, "Bread takes up your hand", { rule: { id: "bread", loaf: LOAF, loaves: LOAVES, guard: GUARD, go: ENOUGH } }),
    place: { plate: "bg/case/chalk_on_the_water_tower", mirror: false, ways: [] },
    opening: { who: { by: "person", person: NELL }, says: "Throw it high! The wire's hot tonight." },
    people: [{ who: NELL, at: 0.06 }],
    enemies: [slot(GUARD)],
    waves: [wave([slot(TORPEDO)], 2)],
    scene: { name: "The Fence at Number Nine", pattern: null },
    beats: inOrder(
      step(ENOUGH, "Over the wall", [...over(FED)], { at: 0.24, pose: "boot", faces: "left", subject: { thing: "the wall", at: 0.1 } }),
      step(ALL, "Every loaf", [...over(LOAVES - FED)], { at: 0.24, pose: "boot", faces: "left", subject: { thing: "the wall", at: 0.1 } }),
    ),
    // Open once enough of it is over (mechanics case/rooms/act2/bread.ts).
    optional: { key: stepKey("walk_away"), name: "Walk away", goal: symbols(1, "boot", "lens", "lips", "key", "book"), reward: [{ op: "getOut", paid: true }], does: "you go, and they eat what they have" },
    rival: null, onClose: [], followUps: [],
    pays: [
      { when: [{ cond: "stepDone", step: ALL }], says: "Every loaf over", gold: { min: 10, max: 16 }, card: true, owes: LOCAL_12 },
      { when: [], says: `${FED} loaves over`, gold: { min: 10, max: 16 }, card: true },
    ],
  },
  enemies: [guard],
  cards,
  leads: [
    {
      def: { id: leadId("a2_44_bread_over_the_wall"), act: 2, kind: "pool", title: "Bread over the Wall", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: BREAD }, reads: [] },
      says: "They've been sitting down in there two days with nothing to eat. We baked all night. Can you throw?",
      by: "bust/nell",
      story: { channel: "door", circles: ["cut"] },
    },
  ],
  spot: { district: "cut", spot: [0.77, 0.57] },
  story: {
    speaker: "bust/nell", knows: ["cut"],
    cracked: ["One landed on a foreman. Walter says that was the best one."],
    hands: {},
  },
};
