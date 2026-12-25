// Ma Mulcahy's Table (fights.md 4): three brothers who swing at you one turn and sit down to supper the next. At supper
// they mend; hit anybody then and they all get up angrier. On Hard they are at it as you walk in, and hungry. Ask Ma about
// the girl upstairs, or put Little Pat on the floor, and the two younger ones go to bed.

import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import type { EnemyId, EnemySlot } from "@yard/core";
import { action, also, apply, attack, cycle, defeat, fleeAll, player, saysOnHard, self, step, symbols, together, until } from "../../dsl.ts";
import { GETS_READY, eliteTake } from "../cases.ts";
import type { Fight } from "./fight.ts";
import { slot } from "./fight.ts";

const BIG_PAT = enemyId("big_pat"), LITTLE_PAT = enemyId("little_pat"), FRANCIS = enemyId("francis_mulcahy");
const MA = personId("ma_mulcahy");
const CASE = caseId("ma_mulcahys_table");

/** What a supper mends each of them, and the Grit each has for one that was spoiled. */
const SUPPER = 8;
const SPOILED = 2;

const getsUp = action("gets_up_from_the_table", "Gets Up from the Table", [apply("grit", SPOILED, self)]);
const supper = until("anyHit", getsUp, action("supper", "Supper", [{ op: "mend", amount: SUPPER, target: self }]));
const says = (line: string, more: string) => ({ says: { line, more, short: "Hit nobody at supper", sign: { pic: "heal", n: SUPPER } } });
/** On Hard he is eating as you walk in. */
const boySlot = (id: EnemyId): EnemySlot => ({ ...slot(id), hardAtIt: supper.id });
/** A blow, then supper, and round again. */
const boy = (blow: ReturnType<typeof action>) => also(cycle([], [blow, supper]), getsUp);

export const maMulcahy: Fight = {
  enemies: [
    { id: BIG_PAT, name: "Big Pat", named: true, acts: [1], role: "elite", hp: 52, triggers: [], pattern: boy(action("big_pats_fist", "Elbows Off the Table", [attack(10)], "fist")) },
    { id: LITTLE_PAT, name: "Little Pat", named: true, acts: [1], role: "elite", hp: 42, triggers: [], pattern: boy(action("little_pats_fists", "Both Fists", [attack(5, 2)], "fist")) },
    { id: FRANCIS, name: "Francis", named: true, acts: [1], role: "elite", hp: 26, triggers: [], pattern: boy(action("francis_trips_you", "Under the Table", [attack(4), apply("exposed", 2, player)], "club")) },
  ],
  people: [{ id: MA, name: "Ma Mulcahy" }],
  case: {
    id: CASE, name: "Ma Mulcahy's Table", act: 1, tier: "elite", street: false,
    grows: GETS_READY,
    goesOn: "Big Pat's fall ends nothing here: he has two brothers, and Ma is still at the head of the table.",
    mech: saysOnHard(
      says(`Every other turn is supper: hit one then, and all three get up with ${SPOILED} Grit.`, `Only a card's blow gets them up. Left alone at supper they mend ${SUPPER}.`),
      { ...says(`They're at supper: hit one, and all three get up with ${SPOILED} Grit.`, `Only a card's blow gets them up; left alone they mend ${SUPPER}. Every other turn they sit down again.`), rule: { id: "hungry", short: SUPPER } },
    ),
    place: { plate: "bg/case/ma_mulcahys_table", mirror: false, ways: [] },
    opening: null,
    people: [{ who: MA, at: 0.07 }],
    enemies: [boySlot(FRANCIS), boySlot(LITTLE_PAT), boySlot(BIG_PAT)],
    waves: [],
    scene: { name: "Ma Mulcahy's Boarding House", pattern: null },
    beats: [
      together(
        step("the_girl_upstairs", "Ask Ma about the girl", [symbols(6, "lips", "lens"), defeat(LITTLE_PAT)], { at: 0.2, pose: "lips", faces: "left", subject: { person: MA }, onFill: [fleeAll(LITTLE_PAT), fleeAll(FRANCIS)] }),
        step("beat_big_pat", "Beat Big Pat", [defeat(BIG_PAT)], { at: 0.34 }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake, { op: "reward", grant: { grant: "maxHp", amount: 4 } }], followUps: [],
  },
  lead: {
    id: leadId("a1_ma_mulcahys_table"), act: 1, kind: "elite", title: "Ma Mulcahy's Table",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Dot ate at Ma Mulcahy's. Nobody leaves that table hungry or walking.", by: "bust/landlady" },
  where: { district: "flats", spot: [0.31, 0.52] },
  close: {
    speaker: "bust/landlady", head: "bust/big_pat", knows: ["flats", "laundry", "street"],
    cracked: [],
    hands: {},
  },
  comes: { channel: "tag" },
};
