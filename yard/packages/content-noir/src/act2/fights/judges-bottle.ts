// The Judge's Private Bottle (docs/yard/four-dollars/fights.md, 37): he signs for a friend, and every drink you take with
// him is one thing less he makes you ask. He pours one a turn, with a nephew at each elbow, and both of them hit a drunk man
// harder. When the bottle is empty he goes home, signed or not.

import type { CardDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { cardId, caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, advance, always, attack, draw, drink, face, gainEnergy, says, step, symbols, together } from "../../dsl.ts";
import { JUDGE_BIRDSALL } from "../../favors.ts";
import type { Fight } from "../fight.ts";

const BOTTLE = caseId("the_judges_private_bottle");
const JUDGE = enemyId("judge_birdsall");
const NEPHEW_1 = enemyId("judges_nephew_1");
const NEPHEW_2 = enemyId("judges_nephew_2");
const SCOTCH = cardId("good_scotch");
const SIGN = stepKey("get_it_signed");

/** What he asks of a sober man. */
const ASKS = 16;
/** How many glasses are in the bottle: one is gone at the end of each turn from the second. */
const GLASSES = 5;
/** What a nephew does to a sober man, and how much harder he hits for each Drunk. */
const SHOVE = 8, HARDER = 2;
/** Nobody sleeps while there is a glass going: one laid out misses one turn, and is up again with half of him left. */
const GETS_UP = { after: 1, healthBps: 5000 };

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const glass = (n: number) => face(0, [gainEnergy(n), draw(1), drink(2)], ["exhaust"]);
const cards: readonly CardDef[] = [
  { id: SCOTCH, name: "Good Scotch", rarity: "special", archetype: "drink", type: "skill", symbols: ["lips"], base: glass(1), upgraded: glass(2) },
];

const nephew = (id: EnemyId, name: string, act: string, called: string): EnemyDef =>
  ({ id, name, acts: [2], role: "bruiser", hp: 36, getsUp: GETS_UP, triggers: [], pattern: always(act, called, [attack({ base: SHOVE, per: HARDER, of: { count: "drunk" } })], "fist") });

export const judgesBottle: Fight = {
  kase: {
    id: BOTTLE, name: "The Judge's Private Bottle", act: 2, tier: "normal", street: false,
    mech: says(`He asks ${ASKS}, less 1 for each Drunk you are. When the bottle's empty, he goes home.`, "Each Drunk is 1 less to ask", { rule: { id: "by_the_drunk", step: SIGN, asks: ASKS } }),
    place: { plate: "bg/case/ashworth_study", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: JUDGE }, says: "Prohibition stops at that door, son. Sit down." },
    people: [],
    enemies: [slot(JUDGE), slot(NEPHEW_1), slot(NEPHEW_2)],
    waves: [],
    scene: { name: "Chambers", pattern: null },
    beats: [together(step(SIGN, "Get it signed", [symbols(ASKS, "lips", "book")], { at: 0.32, pose: "book" }))],
    optional: null,
    rival: { name: "The bottle", meter: GLASSES, advancedBy: [JUDGE], result: [{ op: "getOut" }] },
    onClose: [], followUps: [],
    pays: [{ when: [], says: "Signed", gold: { min: 10, max: 14 }, card: false, owes: JUDGE_BIRDSALL }],
  },
  enemies: [
    {
      id: JUDGE, name: "Judge Birdsall", named: true, acts: [2], role: "hostage", hp: 40, untouchable: true, triggers: [], deals: { card: SCOTCH },
      traits: [{ id: "pours", name: "Pours", says: "You can't hit a judge. He puts a Good Scotch in your hand as your turn starts." }],
      pattern: always("pours_another", "Pours Another", [advance(1)]),
    },
    nephew(NEPHEW_1, "Nephew Clyde", "helps_you_up", "Helps You Up"),
    nephew(NEPHEW_2, "Nephew Orrin", "holds_your_coat", "Holds Your Coat"),
  ],
  cards,
  leads: [
    {
      def: { id: leadId("a2_37_the_judges_private_bottle"), act: 2, kind: "pool", title: "The Judge's Private Bottle", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: BOTTLE }, reads: [] },
      says: "Birdsall will sign anything for a friend. You're not one. He keeps the good Scotch in with the Bibles.",
      by: "bust/neighbor",
      story: { channel: "phone", circles: ["precinct", "hill"] },
    },
  ],
  spot: { district: "crown_hill", spot: [0.85, 0.85] },
  story: {
    speaker: "bust/neighbor", knows: ["precinct", "hill"],
    cracked: ["It's signed. It says 'Dear Augie.' It's still legal."],
    // The bottle ran out first: the way that pays nothing is told as a passed one (telling.ts).
    passed: ["The bottle's empty, and so is the page."],
    hands: {},
  },
};
