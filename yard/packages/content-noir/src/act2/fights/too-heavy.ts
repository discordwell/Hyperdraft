// Too Heavy (docs/yard/four-dollars/fights.md, 45): the last ferry out of the Cut is sinking, and the only way across is to
// throw things over.

import type { CardDef, Count, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { cardId, caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { action, also, attack, cycle, face, says, step, symbols, together, until } from "../../dsl.ts";
import { CAPTAIN_TOOMEY } from "../../favors.ts";
import type { Fight } from "../fight.ts";

const HEAVY = caseId("too_heavy");
const SITTER = enemyId("ferry_bootlegger");
const TOOMEY = personId("captain_toomey");
const OVER_THE_SIDE = cardId("over_the_side");
const FAMILIES = stepKey("talk_the_families_aft");

/** What the boat weighs, and what comes off it: for each card thrown, for the crate, and for the families moved aft. */
const STARTS = 24;
const EACH = 2;
const CRATE = 4;
const AFT = 3;
/** Cards you may throw with one go of Over the Side. */
const ARMFUL = 2;
/** Light enough that she owes you one for it. */
const LIGHT = 4;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const weight: Count = { count: "mech", id: "case", of: "weight" };
const throwIt = (n: number) => face(0, [{ op: "exhaustFromHand", n }]);
const cards: readonly CardDef[] = [
  { id: OVER_THE_SIDE, name: "Over the Side", rarity: "special", archetype: "neutral", type: "skill", symbols: ["boot"], base: throwIt(ARMFUL), upgraded: throwIt(ARMFUL + 1) },
];

const punch = action("off_the_crate", "Gets Up off It", [attack(9)], "fist");
const sits = until("hit", punch, action("sits_on_the_crate", "Sits on the Crate", []));
const sitter: EnemyDef = { id: SITTER, name: "Bootlegger", acts: [2], role: "bruiser", hp: 24, triggers: [], pattern: also(cycle([], [sits]), punch) };

export const tooHeavy: Fight = {
  kase: {
    id: HEAVY, name: "Too Heavy", act: 2, tier: "normal", street: false,
    mech: says(`From turn 2 the river hits you for what the boat weighs. Every card you exhaust is ${EACH} less.`, `The boat weighs ${STARTS}`, {
      rule: { id: "weight", starts: STARTS, each: EACH, crate: SITTER, crateWeighs: CRATE, families: FAMILIES, familiesWeigh: AFT, throws: OVER_THE_SIDE },
    }),
    // Turned round: the gap in the rail is on Augie's side, and the crate where the two sit.
    place: { plate: "bg/case/too_heavy", mirror: true, ways: [] },
    opening: { who: { by: "person", person: TOOMEY }, says: "Throw your hat in too. I mean it." },
    people: [{ who: TOOMEY, at: 0.085 }],
    enemies: [slot(SITTER), slot(SITTER)],
    waves: [],
    scene: { name: "The River", pattern: cycle([], [action("comes_over_the_side", "Comes over the Side", [attack({ base: 0, per: 1, of: weight })], "water")]), at: { x: 0.5, lift: 0.02 } },
    beats: [
      together(
        step("hold_her_straight", "Hold her straight", [symbols(5, "key", "boot")], { at: 0.22, pose: "key" }),
        step(FAMILIES, "Talk the families aft", [symbols(3, "lips", "book")], { at: 0.32, pose: "lips" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    // You throw it across, or it goes down: nobody gets there by beating two men on a crate.
    shut: true,
    pays: [
      { when: [{ cond: "compare", of: weight, atLeast: LIGHT + 1 }], says: "Across", gold: { min: 10, max: 16 }, card: false, gives: [{ grant: "deck", does: "remove", n: 1 }] },
      { when: [], says: `Across, at ${LIGHT} or less`, gold: { min: 10, max: 16 }, card: false, gives: [{ grant: "deck", does: "remove", n: 1 }], owes: CAPTAIN_TOOMEY },
    ],
  },
  enemies: [sitter],
  people: [{ id: TOOMEY, name: "Captain Toomey" }],
  cards,
  leads: [
    {
      def: { id: leadId("a2_45_too_heavy"), act: 2, kind: "pool", title: "Too Heavy", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: HEAVY }, reads: [] },
      says: "They're clearing the Cut tonight, and Peg Toomey's boat is the last one out. It holds forty. There's ninety on the dock.",
      by: "bust/stevedore",
      story: { channel: "door", circles: ["cut", "river"] },
    },
  ],
  spot: { district: "cut", spot: [0.65, 0.85] },
  story: {
    speaker: "bust/stevedore", knows: ["cut", "river"],
    cracked: ["Ninety across. The piano didn't make it. Nobody misses it but the Kowalskis."],
    hands: {},
  },
};
