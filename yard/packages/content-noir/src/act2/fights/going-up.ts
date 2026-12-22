// Going Up (docs/yard/four-dollars/fights.md, 43): the car holds three, so the best man to have in the elevator is one
// who is no trouble. Whoever goes down makes room, and at the next floor somebody worse gets on.

import type { EnemyDef, EnemyId, EnemySlot, Op } from "@yard/core";
import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { action, always, apply, attack, call, cycle, player, step, symbols, together, wave } from "../../dsl.ts";
import { BOUNCER, PRECINCT_DICK, TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";

const GOING_UP = caseId("going_up");
const CLERK = enemyId("tax_clerk");
const FITCH = enemyId("alderman_fitch");
const CLEO = personId("cleo");
const ELEVENTH = stepKey("eleventh_floor");

/** How many the car holds. */
const HOLDS = 3;

const people: readonly EnemyDef[] = [
  { id: CLERK, name: "Tax Clerk", acts: [2], role: "no trouble", hp: 14, triggers: [], pattern: always("treads_on_your_foot", "Treads on Your Foot", [attack(3)], "fist") },
  { id: FITCH, name: "Alderman Fitch", acts: [2], role: "nuisance", hp: 30, triggers: [], pattern: always("cigar_smoke", "Cigar Smoke", [apply("shaken", 1, player)]) },
];

const slot = (enemy: EnemyId, own: EnemySlot["ownStep"] = null): EnemySlot => ({ enemy, cast: null, ownStep: own });
/** One place in the car: if it is empty as the doors open, the next one waiting takes it. */
const aPlace: Op = { op: "if", cond: { cond: "compare", of: { count: "enemies" }, atMost: HOLDS - 1 }, then: [call], else: [] };

export const goingUp: Fight = {
  kase: {
    id: GOING_UP, name: "Going Up", act: 2, tier: "normal", street: false,
    place: { plate: "bg/case/the_hill_account", mirror: false, ways: [] },
    opening: { who: { by: "person", person: CLEO }, says: "Car holds three, mister. One gets off, one gets on." },
    people: [{ who: CLEO, at: 0.05 }],
    enemies: [slot(CLERK), slot(FITCH), slot(PRECINCT_DICK)],
    waves: [wave([slot(BOUNCER, ELEVENTH)], null), wave([slot(TORPEDO)], null), wave([slot(TORPEDO)], null), wave([slot(TORPEDO)], null), wave([slot(TORPEDO)], null)],
    scene: { name: "The Elevator", pattern: cycle([], [action("the_doors_open", "The Doors Open", [aPlace, aPlace, aPlace])]), at: { x: 0.93, lift: 0.1 } },
    beats: [
      together(
        step(ELEVENTH, "Eleventh floor", [symbols(4, "key", "boot")], { at: 0.12, pose: "key", faces: "left", subject: { person: CLEO } }),
        step("what_the_alderman_is_carrying", "What the alderman is carrying", [symbols(3, "lens", "lips")], { at: 0.28, pose: "look" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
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
    speaker: "augie", knows: ["hill", "precinct"],
    cracked: ["Eleven floors, and a list of every man the mayor pays. Fitch had it in with his cigars."],
    passed: ["Eleven floors, and a list of every man the mayor pays. Fitch had it in with his cigars."],
    hands: {},
  },
};
