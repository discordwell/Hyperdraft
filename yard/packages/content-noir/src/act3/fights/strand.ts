// Strand at My Door (docs/yard/four-dollars/fights.md, 64): a policeman who hates his warrant, and cannot see what is
// coming out of the mirror behind him. The way to lose is to hit it. He closes the cuffs (mechanics case/ops/cuff.ts).

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import type { Fight } from "../../act2/fight.ts";
import { action, always, attack, cycle, defeat, says, setFlag, step, summon, symbols, together } from "../../dsl.ts";
import { LT_STRAND, owes } from "../../favors.ts";
import { PAY_BOOK, STRAND_DOWN } from "../flags.ts";
import { BALL_EXHIBITS } from "../spine.ts";

const CASE = caseId("strand_at_my_door");
const STRAND = enemyId("lt_strand");
const GUEST = enemyId("guest_on_the_stairs");

/** What a night in the cell is worth to you, beside the day it takes. */
const A_NIGHTS_SLEEP = 20;
/** How many the landing holds. */
const GUESTS = 3;
/** Everything Augie has gathered that a policeman would look at twice, the Ball's exhibits and the pay book. */
const EXHIBITS = [...BALL_EXHIBITS, PAY_BOOK] as const;
/** What he must be told, and how much of it he has already heard about: some of it always wants saying, or the case would close as it opens. */
const TOLD = 14;
const HEARD = 9;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  { id: STRAND, name: "Lt. Strand", named: true, acts: [3], role: "caller", hp: 260, triggers: [],
    // What putting him down costs is said on him: it starts with the case after this one (act.ts `joins`).
    traits: [{ id: "a_policeman", name: "A policeman", says: "Put him down, and a Flatfoot joins every ordinary case after this one." }],
    pattern: always("the_cuffs", "The Cuffs", [{ op: "cuff", heals: A_NIGHTS_SLEEP }]) },
  { id: GUEST, name: "Masked Guest", acts: [3], role: "minion", hp: 46, triggers: [], pattern: cycle([], [action("reaches_past_him", "Reaches Past Him", [attack(12)], "reach")]) },
];

export const strandAtMyDoor: Fight = {
  kase: {
    id: CASE, name: "Strand at My Door", act: 3, tier: "normal", street: false,
    mech: says("Attack, or tell him nothing, and he closes a cuff. Two, and you sleep in a cell.", "No Attacks. Talk to him."),
    place: { plate: "bg/case/the_bailiff_calls", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: STRAND }, says: "Make it easy on both of us, Augie." },
    people: [],
    enemies: [slot(STRAND)],
    waves: [],
    // One more out of the mirror by the coat rack every turn, for as long as he will not turn round.
    scene: { name: "The Landing on Cable Street", pattern: cycle([], [action("up_the_stairs", "Out of the Mirror", [summon(GUEST, 1, GUESTS)])]), at: { x: 0.76, lift: 0.4 } },
    beats: [
      together(
        step("tell_him", "Tell him", [symbols(TOLD, "lips", "book"), defeat(STRAND)], {
          at: 0.34, pose: "lips",
          startFrom: [{ flags: EXHIBITS, amount: 1, cap: HEARD }],
          onFill: [{ op: "if", cond: { cond: "compare", of: { count: "enemiesNamed", enemy: STRAND }, atLeast: 1 }, then: [owes(LT_STRAND)], else: [setFlag(STRAND_DOWN)] }],
        }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "No gold and no card", gold: 0, card: false }],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_64_strand_at_my_door"), act: 3, kind: "pool", title: "Strand at My Door", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [...EXHIBITS] },
      says: "There's a policeman on your stairs with his hat off, Mr. Sloane. Knock him down, and there'll be one everywhere you go.",
      by: "bust/super",
      story: { channel: "door", circles: ["flats", "precinct"] },
    },
  ],
  spot: { district: "flats", spot: [0.12, 0.44] },
  story: {
    speaker: "bust/strand", knows: ["precinct"],
    cracked: ["I turned round. I wish you'd let me not."],
    swap: [{ when: [{ cond: "flag", flag: STRAND_DOWN, set: true }], then: { cracked: ["That's a policeman you've got on your floor, Augie."] } }],
    passed: ["That's a policeman you've got on your floor, Augie."],
    unpaid: ["You slept like a child, Augie. Go home."],
    hands: {},
  },
};
