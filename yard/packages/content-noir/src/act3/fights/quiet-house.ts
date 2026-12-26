// The Quiet House (docs/yard/four-dollars/fights.md, 56): everyone in the ward is asleep, and every card you play after
// the third wakes one of them. It is the one room where a card that costs nothing costs something.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { eliteTake } from "../../act1/cases.ts";
import type { Fight } from "../../act2/fight.ts";
import { A_SYMBOL_IN_ACT_3, action, also, asksMore, attack, cycle, defeatOrLay, fleeAll, onHard, onceFilled, onTheCase, says, step, stoppedBy, symbols, together } from "../../dsl.ts";

const CASE = caseId("the_quiet_house");
const PRUCE = enemyId("matron_pruce");
const SLEEPER = enemyId("ward_sleeper");

/** Cards a turn that wake nobody, and what one who is woken hits for, once, before he lies down again. */
const QUIET = 3;
const WOKEN = 7;
const WOKEN_ON_HARD = 8;
const BEDS = 4;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
/** The way out of the ward for the sleepers. On Hard she is at its door as you walk in, and what keeps it open is what the door itself takes: a foot in it. */
const LINEN = "the_linen_room";
const locks = onTheCase("boot", action("locks_the_linen_room", "Locks the Linen Room", [asksMore(2, LINEN)]));
const sleeps = action("sleeps", "Sleeps", []);
const walks = onHard([attack(WOKEN_ON_HARD)], action("walks_in_his_sleep", "Walks in His Sleep", [attack(WOKEN)], "reach"));
const asleep = (hits: number): string => `He does nothing until he is woken, by a hit or by a card too many. Then he hits for ${hits} as the turn ends, and lies down again.`;

const lightsOut = stoppedBy({ symbol: "key" }, action("lights_out", "Lights Out", [attack(18)], "club"));

const people: readonly EnemyDef[] = [
  // On Hard an empty ward gives her nothing to lie still for, so there is no turn in it with nobody to face.
  {
    id: PRUCE, name: "Matron Edda Pruce", named: true, acts: [3], role: "elite", hp: 130, getsUp: { after: 2, healthBps: 5000, soon: { who: SLEEPER, stands: false } }, triggers: [],
    pattern: also(cycle([], [lightsOut, action("tucks_you_in", "Tucks You In", [attack(16)], "reach")], [onceFilled("the_charts", lightsOut)]), locks),
  },
  {
    id: SLEEPER, name: "Sleeper", acts: [3], role: "minion", hp: 55, triggers: [],
    traits: [{ id: "asleep", name: "Asleep", says: asleep(WOKEN), hardSays: asleep(WOKEN_ON_HARD), while: "still" }],
    // Asleep until the room wakes him (mechanics case/rooms/act3/sleepers.ts), so the second move is never his pattern's own.
    pattern: { actions: [sleeps, walks], opener: [], then: { kind: "cycle", order: [sleeps.id] }, swaps: [] },
  },
];

export const quietHouse: Fight = {
  kase: {
    id: CASE, name: "The Quiet House", act: 3, tier: "elite", street: false,
    mech: says(`${QUIET === 3 ? "Three" : QUIET} cards a turn are quiet. Each one after that wakes a sleeper, and so does hitting one.`, "Quiet cards left", { pic: "asleep" }, { rule: { id: "sleepers", quiet: QUIET, who: SLEEPER, move: walks.id } }),
    place: { plate: "bg/case/the_quiet_house", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [{ ...slot(PRUCE), hardAtIt: locks.id }, ...Array.from({ length: BEDS }, () => slot(SLEEPER))],
    waves: [],
    scene: { name: "The Ward", pattern: null },
    beats: [
      together(
        step(LINEN, "The linen room", [symbols(4, "boot", "key")], { at: 0.2, pose: "boot", faces: "left", subject: { thing: "the linen cupboard", at: 0.05 }, onFill: [fleeAll(SLEEPER)] }),
        step("the_charts", "The charts", [symbols(4, "lens", "book")], { at: 0.28, pose: "book" }),
        step("defeat_pruce", "Defeat Matron Pruce", [defeatOrLay(PRUCE, A_SYMBOL_IN_ACT_3)], { at: 0.36, pose: "boot", names: PRUCE }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_56_the_quiet_house"), act: 3, kind: "elite", title: "The Quiet House", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "My sister went to the League's rest home for a week. That was March.",
      by: "bust/landlady",
      pin: "bust/landlady",
      story: { channel: "door" },
    },
  ],
  spot: { district: "crown_hill", spot: [0.6, 0.16] },
  story: {
    speaker: "bust/landlady", head: "bust/matron_pruce", knows: ["flats", "precinct"],
    cracked: ["She slept from March to now, and the first thing she said was that she's tired."],
    hands: {},
  },
};
