// The Funhouse (docs/yard/four-dollars/fights.md, 74): after every third turn you and the man in the glass change places,
// your health for his. Every point you take off him before that is one you will be missing after it.

import type { ActionDef, EnemyDef, NonEmpty } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { GROWS, slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, cycle, says, step, symbols, together, wave } from "../../dsl.ts";
import { GETS_UP, GUEST_FROM_BELOW } from "../enemies.ts";

const CASE = caseId("the_funhouse");
const GLASS = enemyId("man_in_the_glass");

/** You change places as every third turn ends. */
const EVERY = 3;
const waits: readonly ActionDef[] = Array.from({ length: EVERY - 1 }, (_, i) => action(`you_change_places_in_${EVERY - 1 - i}`, `You change places in ${EVERY - 1 - i}`, []));
const trade = action("you_change_places", "You Change Places", [{ op: "trade", with: GLASS }]);

const people: readonly EnemyDef[] = [
  {
    id: GLASS, name: "The Man in the Glass", named: true, acts: [3], role: "bruiser", hp: 80, getsUp: GETS_UP, triggers: [],
    pattern: cycle([], [action("does_what_you_do", "Does What You Do", [attack(12)], "fist"), action("does_it_first", "Does It First", [attack(16)], "fist")]),
  },
];

export const funhouse: Fight = {
  kase: {
    id: CASE, name: "The Funhouse", act: 3, tier: "normal", street: false,
    mech: says("As every third turn ends, you change places with him: his health is yours, and yours is his.", "Every third turn: your health for his", { rule: { id: "trade", who: GLASS, every: EVERY } }),
    grows: GROWS,
    place: { plate: "bg/case/under_crown_hill", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: GLASS }, says: "You look terrible, Mr. Sloane. I feel fine." },
    people: [],
    enemies: [slot(GLASS)],
    waves: [wave([slot(GUEST_FROM_BELOW)], 4)],
    scene: { name: "The House of Mirrors", pattern: cycle([], [...waits, trade] as unknown as NonEmpty<ActionDef>) },
    beats: [
      together(
        // 7 on Hard.
        step("which_one_is_the_door", "Which one is the door", [symbols(6, "lens", "key")], { at: 0.2, pose: "lens" }),
        step("break_the_rest", "Break the rest", [symbols(6, "boot", "key")], { at: 0.3, pose: "boot" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_74_the_funhouse"), act: 3, kind: "pool", title: "The Funhouse", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "Lakeside Park's shut for the winter. My brother went in the mirror house on Sunday. Somebody came out.",
      by: "bust/fulton_kid",
      story: { channel: "door", circles: ["flats"] },
    },
  ],
  spot: { district: "crown_hill", spot: [0.76, 0.7] },
  story: {
    speaker: "bust/fulton_kid", knows: ["flats"],
    cracked: ["The one that came out parts his hair on the other side. Ma says leave it."],
    passed: ["All the glass is broke. My brother's fine. He keeps asking which one he is."],
    hands: {},
  },
};
