// The Women at the Gate (docs/yard/four-dollars/fights.md, 27): the act's other midpoint. Three of the deep shift push an
// ore car up to the gate, and each man's wife is standing in front of him. Nobody hits them; they stop when they are
// called by their names.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { action, advance, cycle, fleeAll, later, saysOnHard, setFlag, step, symbols, together, wave } from "../../dsl.ts";
import { PRECINCT_DICK, TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";
import { RANG_MIDPOINT, WALT_HOME } from "../flags.ts";
import { MRS_SABO_PERSON, NELL } from "../people.ts";

const WOMEN_AT_THE_GATE = caseId("the_women_at_the_gate");
const PUSHER = enemyId("ore_car_man");
const MRS_URBAN = personId("mrs_urban");
const STOP = stepKey("stop_the_car");
const CRATE = stepKey("break_a_crate");

/** How far the car has to go, 1 a man a turn; and what more the crate asks once it is through. */
const TRACK = 9;
const THROUGH = 2;
/** What one man's name costs. */
const NAME = 2;

/** What the car hits you for on Hard, for each card you are still holding. */
const A_HAND = 7;
const RULE: CaseRules = { says: { line: `You can't hit a man while his wife stands there. Every ${NAME} names, one of them stops pushing.`, short: `${NAME} names, and one stops pushing`, sign: { pic: "his_wife_is_there", n: NAME } } };
const RULE_ON_HARD: CaseRules = {
  says: { line: `You're in the line with the women. Until you stop the car, it hits you as each turn ends: ${A_HAND} for each card you still hold.`, more: `Every ${NAME} names, one of the men stops pushing. Junk you hold doesn't count.`, short: `${A_HAND} for each card you still hold`, sign: { pic: "his_wife_is_there" } },
  rule: { id: "hands_full", each: A_HAND, until: STOP },
};

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const pushes = action("pushes_the_car", "Pushes the Car", [advance(1)]);

const people: readonly EnemyDef[] = [
  {
    id: PUSHER, name: "Deep Shift", acts: [2], role: "hostage", hp: 32, triggers: [], untouchable: true,
    traits: [{ id: "his_wife_is_there", name: "His wife is standing there", says: "You can't hit him. Call him by his name." }],
    pattern: cycle([], [pushes], [{ when: { swap: "stepFilled", step: STOP }, from: pushes, to: action("leans_on_it", "Leans on It", []) }]),
  },
];

export const womenAtTheGate: Fight = {
  kase: {
    id: WOMEN_AT_THE_GATE, name: "The Women at the Gate", act: 2, tier: "normal", street: false,
    mech: saysOnHard(RULE, RULE_ON_HARD),
    place: { plate: "bg/case/the_women_at_the_gate", mirror: false, ways: [] },
    opening: null,
    people: [{ who: NELL, at: 0.06 }, { who: MRS_SABO_PERSON, at: { x: 0.565, lift: 0.05 } }, { who: MRS_URBAN, at: { x: 0.71, lift: 0.05 } }],
    enemies: [slot(PUSHER), slot(PUSHER), slot(PUSHER), slot(PRECINCT_DICK)],
    // More of them than it is worth beating: what is in the crates is why you came.
    waves: [wave([slot(TORPEDO), later(RANG_MIDPOINT, PRECINCT_DICK)], 4), wave([slot(PRECINCT_DICK)], 6), wave([slot(TORPEDO)], 8), wave([slot(PRECINCT_DICK)], 10), wave([slot(TORPEDO)], 12)],
    scene: { name: "The Ore Track", pattern: null },
    beats: [
      together(
        step("call_them_by_name", "Call them by name", [symbols(6, "lips", "book")], { at: 0.32, pose: "lips", payroll: { enemy: PUSHER, each: NAME, down: NAME }, onFill: [fleeAll(PUSHER)] }),
        step(STOP, "Stop the car", [symbols(4, "boot", "key")], { at: 0.3, pose: "force", faces: "left", subject: { thing: "the ore car", at: 0.17 } }),
      ),
      together(step(CRATE, "Break a crate", [symbols(3, "key", "boot", "lens")], { at: 0.3, pose: "force", faces: "left", subject: { thing: "the crates in the ore car", at: 0.22 } })),
    ],
    optional: { key: stepKey("say_walts_name_again"), name: "Say Walt's name again", goal: symbols(1, "lips"), reward: [{ op: "heal", amount: 5 }, setFlag(WALT_HOME)] },
    rival: { name: "The ore car", meter: TRACK, advancedBy: [PUSHER], result: [{ op: "rewriteStep", step: { step: "key", key: CRATE }, to: { grow: THROUGH } }] },
    onClose: [], followUps: [],
  },
  enemies: people,
  people: [{ id: MRS_URBAN, name: "Mrs. Urban" }],
  leads: [
    {
      def: { id: leadId("a2_27_the_women_at_the_gate"), act: 2, kind: "midpoint", title: "The Women at the Gate", lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: WOMEN_AT_THE_GATE }, reads: [RANG_MIDPOINT] },
      says: "The deep shift comes up and walks right past us. My own Walt doesn't know me.",
      by: "bust/nell", pin: "bust/nell",
      story: { channel: "door", shows: { glass: "office/glass/nell" } },
    },
  ],
  spot: { district: "cut", spot: [0.61, 0.65] },
  story: {
    speaker: "bust/nell", knows: ["cut"],
    picture: { cracked: "close/down_number_nine", when: [{ when: [{ cond: "flag", flag: WALT_HOME, set: true }], then: "close/down_number_nine.walt_home" }] },
    cracked: ["That's not my Walt."],
    swap: [{ when: [{ cond: "flag", flag: WALT_HOME, set: true }], then: { cracked: ["He knows me. He asked me what month it is."] } }],
    hands: { by: "bust/nell" },
  },
};
