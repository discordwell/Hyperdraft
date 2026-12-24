// The League's Free Clinic (docs/yard/four-dollars/fights.md, 70): they buy blood. A pint of your health is a symbol, as
// often as you like, and each costs more than the last.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId, personId } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, cycle, says, step, symbols, together, wave } from "../../dsl.ts";
import { GETS_UP } from "../enemies.ts";

const CASE = caseId("the_leagues_free_clinic");
const ORDERLY = enemyId("orderly");
const MARROW = personId("nurse_marrow");

/** What the first pint costs, and what each after it costs more. */
const PINT = 5;
const MORE = 3;
/** She stops at three. */
const MOST = 3;

const people: readonly EnemyDef[] = [
  {
    id: ORDERLY, name: "Orderly", acts: [3], role: "bruiser", hp: 55, getsUp: GETS_UP, triggers: [],
    pattern: cycle([], [action("holds_you_down", "Holds You Down", [attack(12)], "fist")]),
  },
];

export const freeClinic: Fight = {
  kase: {
    id: CASE, name: "The League's Free Clinic", act: 3, tier: "normal", street: false,
    mech: says(`She takes ${MOST} pints of you, no more: ${PINT} health puts 1 on a step, then ${PINT + MORE}, then ${PINT + 2 * MORE}.`, `${MOST} pints, 1 symbol each`, { health: { price: PINT, rises: MORE, most: MOST } }),
    place: { plate: "bg/case/the_leagues_free_clinic", mirror: false, ways: [] },
    opening: { who: { by: "person", person: MARROW }, says: "It's only a pint, Mr. Sloane. You'll never miss it." },
    people: [{ who: MARROW, at: { x: 0.45, lift: 0.04 } }],
    enemies: [slot(ORDERLY), slot(ORDERLY)],
    waves: [wave([slot(ORDERLY), slot(ORDERLY)], 4)],
    scene: { name: "The Donors' Room", pattern: null },
    beats: [
      together(
        step("the_donors_list", "The donors' list", [symbols(4, "book", "lens")], { at: 0.24, pose: "book", faces: "left", subject: { thing: "the donors' list on the wall", at: 0.16 } }),
        step("the_cold_room", "The cold room", [symbols(4, "lens", "key")], { at: 0.3, pose: "lens" }),
        step("out_the_back", "Out the back", [symbols(4, "key", "boot")], { at: 0.36, pose: "key" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  people: [{ id: MARROW, name: "Nurse Marrow" }],
  leads: [
    {
      def: { id: leadId("a3_70_the_free_clinic"), act: 3, kind: "pool", title: "The League's Free Clinic", lifespan: 3, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "They gave my boy a dollar and a biscuit for a pint. He went back Tuesday. He went back Wednesday.",
      by: "bust/landlady",
      story: { channel: "door", circles: ["flats", "house"] },
    },
  ],
  spot: { district: "narrows", spot: [0.5, 0.78] },
  story: {
    speaker: "bust/landlady", knows: ["flats", "house"],
    cracked: ["He's home. He eats like two of him."],
    passed: ["He's home. He says they had his name on nine jars."],
    hands: {},
  },
};
