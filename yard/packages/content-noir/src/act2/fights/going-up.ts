// Going Up (docs/yard/four-dollars/fights.md, 43): the car holds three, so the best man to have in the elevator is one
// who is no trouble. Whoever goes down makes room, and at the next floor somebody worse gets on. But what the alderman
// carries is easier had out of his coat once he is down.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { action, always, apply, attack, cycle, player, says, step, symbols, together, wave } from "../../dsl.ts";
import { BOUNCER, PRECINCT_DICK, TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";

const GOING_UP = caseId("going_up");
const CLERK = enemyId("tax_clerk");
const FITCH = enemyId("alderman_fitch");
const CLEO = personId("cleo");
const ELEVENTH = stepKey("eleventh_floor");

/** How many the car holds. */
const HOLDS = 3;
const IN_HIS_COAT = stepKey("what_fitch_is_carrying");
/** What it asks with him standing over it, and how much less with him down. */
const CARRIES = 6;
const DOWN = 2;

const people: readonly EnemyDef[] = [
  { id: CLERK, name: "Tax Clerk", acts: [2], role: "no trouble", hp: 14, triggers: [], pattern: always("treads_on_your_foot", "Treads on Your Foot", [attack(5)], "fist") },
  { id: FITCH, name: "Alderman Fitch", acts: [2], role: "nuisance", hp: 30, named: true, triggers: [],
    traits: [{ id: "in_his_coat", name: "It's in his coat", says: `With him down, what he's carrying asks ${DOWN} less.` }], pattern: cycle([], [action("cigar_smoke", "Cigar Smoke", [apply("shaken", 1, player)]), action("flicks_his_ash", "Flicks His Ash", [attack(12)], "flame")]) },
];

const slot = (enemy: EnemyId, own: EnemySlot["ownStep"] = null): EnemySlot => ({ enemy, cast: null, ownStep: own });

export const goingUp: Fight = {
  kase: {
    id: GOING_UP, name: "Going Up", act: 2, tier: "normal", street: false,
    mech: says("The car holds three. Drop a man, and the doors open for the next one.", "One off, one on", { rule: { id: "coat", who: FITCH, step: IN_HIS_COAT, less: DOWN } }),
    place: { plate: "bg/case/going_up", mirror: false, ways: [] },
    opening: { who: { by: "person", person: CLEO }, says: "Step in or step off." },
    people: [{ who: CLEO, at: { x: 0.035, lift: 0.05 } }],
    enemies: [slot(CLERK), slot(FITCH), slot(BOUNCER, ELEVENTH)],
    waves: [wave([slot(PRECINCT_DICK)], null), wave([slot(TORPEDO)], null), wave([slot(TORPEDO)], null), wave([slot(TORPEDO)], null), wave([slot(TORPEDO)], null)],
    scene: { name: "The Elevator", pattern: cycle([], [action("the_doors_open", "The Doors Open", [{ op: "call", upTo: HOLDS }])]) },
    beats: [
      together(
        step(ELEVENTH, "Eleventh floor", [symbols(5, "boot", "key")], { at: 0.12, pose: "look", faces: "left", subject: { person: CLEO } }),
        step(IN_HIS_COAT, "What Fitch is carrying", [symbols(CARRIES, "lens", "lips")], { at: 0.28, pose: "look" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "The mayor's payroll", gold: { min: 16, max: 24 }, card: false, gives: [{ grant: "card", tier: "elite" }] }],
  },
  enemies: people,
  people: [{ id: CLEO, name: "Cleo" }],
  leads: [
    {
      def: { id: leadId("a2_43_going_up"), act: 2, kind: "pool", title: "Going Up", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: GOING_UP }, reads: [] },
      says: "Alderman Fitch carries it in his coat, and he never takes the stairs. I run his elevator.",
      by: "bust/nell",
      story: { channel: "phone", circles: ["hill", "precinct"] },
    },
  ],
  spot: { district: "lantern_row", spot: [0.55, 0.28] },
  story: {
    speaker: "bust/nell", knows: ["hill", "precinct"],
    cracked: ["Every man the mayor pays. Fitch kept the list in with his cigars."],
    passed: ["Every man the mayor pays. Fitch kept the list in with his cigars."],
    hands: {},
  },
};
