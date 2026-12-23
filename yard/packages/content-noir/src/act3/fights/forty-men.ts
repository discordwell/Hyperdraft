// Forty Men at the Pay Window (docs/yard/four-dollars/fights.md, 60): the drowned of 1889 want their last week's wages.
// They get up until they are paid, and a man on his back signs at half price, so fists and symbols do half each. Whoever
// is on his feet as you draw has a wet hand on a card of yours, and the ink runs.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import type { Fight } from "../../act2/fight.ts";
import { always, attack, says, setFlag, step, symbols, together, wave } from "../../dsl.ts";
import { PAY_BOOK } from "../flags.ts";

const CASE = caseId("forty_men_at_the_pay_window");
const MINER = enemyId("drowned_miner");

/** Wages: this much money is a symbol. */
const GOLD = 15;
/** What a man signs for, and what a symbol counts for while one of them is down. */
const EACH = 2;
const DOWN = 2;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  { id: MINER, name: "Drowned Miner", acts: [3], role: "minion", hp: 44, getsUp: { after: 2, healthBps: 10000 }, triggers: [], pattern: always("wants_his_week", "Wants His Week's Wages", [attack(10)], "reach") },
];

export const fortyMen: Fight = {
  kase: {
    id: CASE, name: "Forty Men at the Pay Window", act: 3, tier: "normal", street: false,
    mech: says(`2 symbols pay a man, or 1 if he's down. ${GOLD} gold is 1, once a turn. As you draw, each man on his feet wets a card: no symbols on it this turn.`, "Each man standing wets a card", { gold: { price: GOLD, onceATurn: true }, rule: { id: "wet_hands", who: MINER } }),
    place: { plate: "bg/case/forty_men_at_the_pay_window", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: MINER }, says: "Is it Friday?" },
    people: [],
    enemies: [slot(MINER), slot(MINER), slot(MINER)],
    // The next in line, one at a time, as each man before them is paid.
    waves: [wave([slot(MINER)], null), wave([slot(MINER)], null), wave([slot(MINER)], null)],
    scene: { name: "The Pay Window", pattern: null },
    beats: [
      // Six men.
      together(step("pay_six_men", "Pay six men", [symbols(12, "key", "book")], {
        at: 0.34, pose: "book",
        payroll: { enemy: MINER, each: EACH, down: DOWN },
        onFill: [setFlag(PAY_BOOK), { op: "reward", grant: { grant: "piece", find: { kind: "candle", name: "A drowned man's lamp", picture: "piece/taper" } } }],
      })),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: [{ cond: "passed" }, { cond: "compare", of: { count: "enemies" }, atMost: 0 }], says: "Nobody paid", gold: 0, card: false },
      { when: [], says: "Six men paid", gold: 10, card: true },
    ],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_60_forty_men"), act: 3, kind: "pool", title: "Forty Men at the Pay Window", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "There's a line outside the old colliery pay office, and water all down the road. Nobody's been paid there since 1889.",
      by: "bust/pit_miner",
      story: { channel: "door", circles: ["rail", "flats"] },
    },
  ],
  spot: { district: "cut", spot: [0.62, 0.62] },
  story: {
    speaker: "bust/pit_miner", knows: ["rail", "flats"],
    cracked: ["They signed for it, every one. My grandfather's in there, third from the bottom."],
    passed: ["They're lying down. They'll be back in line by Friday."],
    hands: {},
  },
};
