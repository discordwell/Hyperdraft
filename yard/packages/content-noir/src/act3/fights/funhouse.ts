// The Funhouse (docs/yard/four-dollars/fights.md, 74): as your first turn ends you and the man in the glass change
// places, your health for his. Every point you take off him before that is one you will be missing after it.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, atIt, attack, cycle, onceFilled, onTheCase, says, step, symbols, together, wave } from "../../dsl.ts";
import { GETS_UP, GUEST_FROM_BELOW } from "../enemies.ts";

const CASE = caseId("the_funhouse");
const GLASS = enemyId("man_in_the_glass");

const trade = action("you_change_places", "You Change Places", [{ op: "trade", with: GLASS }]);

/** The way out. When the glass turns it is the other way round, so it takes what it did not. */
const DOOR = "which_one_is_the_door";
const turns = onTheCase("lens", action("turns_the_glass_round", "Turns the Glass Round", [{ op: "rewriteStep", step: { step: "key", key: stepKey(DOOR) }, to: { grow: 0, turned: true } }]));
const whatYouDo = action("does_what_you_do", "Does What You Do", [attack(12)], "fist");

const people: readonly EnemyDef[] = [
  {
    id: GLASS, name: "The Man in the Glass", named: true, acts: [3], role: "bruiser", hp: 80, getsUp: GETS_UP, triggers: [],
    pattern: atIt(cycle([], [turns, whatYouDo, action("does_it_first", "Does It First", [attack(16)], "fist")], [onceFilled(DOOR, turns, whatYouDo)])),
  },
];

export const funhouse: Fight = {
  kase: {
    id: CASE, name: "The Funhouse", act: 3, tier: "normal", street: false,
    mech: says("As your first turn ends, you change places with him: his health is yours, and yours is his.", "You change places once", { pic: "swap" }, { rule: { id: "trade", who: GLASS } }),
    place: { plate: "bg/case/the_funhouse", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(GLASS)],
    waves: [wave([slot(GUEST_FROM_BELOW)], 4)],
    scene: { name: "The House of Mirrors", pattern: cycle([trade], [action("the_glass_is_still", "The Glass Is Still", [])]) },
    beats: [
      together(
        step(DOOR, "Which one is the door", [symbols(6, "lens", "key")], { at: 0.2, pose: "lens", subject: { thing: "the first mirror", at: { x: 0.27, lift: 0.2 } } }),
        step("break_the_rest", "Break the rest", [symbols(6, "boot", "key")], { at: 0.3, pose: "boot" }),
      ),
    ],
    // Closed on turn 1, it gives as it closes what the end of that turn would have, so nobody stays for it.
    optional: null, rival: null, onClose: [{ op: "heal", amount: { base: 0, per: 1, of: { count: "mech", id: "case", of: "the health he has over yours, if you haven't changed places yet" } } }], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_74_the_funhouse"), act: 3, kind: "pool", title: "The Funhouse", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "My brother went in the mirror house on Sunday. Somebody came out.",
      by: "bust/fulton_kid",
      story: { channel: "door", circles: ["flats"] },
    },
  ],
  spot: { district: "crown_hill", spot: [0.76, 0.7] },
  story: {
    speaker: "bust/fulton_kid", knows: ["flats"],
    cracked: [],
    hands: {},
  },
};
