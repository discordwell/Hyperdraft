// Around the Block (docs/yard/four-dollars/fights.md, 71): every fourth turn is the first again, and he leaves with the
// health he came with. So the only thing worth having is a symbol on the case.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, cycle, says, step, symbols, together } from "../../dsl.ts";
import { GETS_UP } from "../enemies.ts";

const CASE = caseId("around_the_block");
const GRAY = enemyId("man_in_gray");

const people: readonly EnemyDef[] = [
  {
    // On a lap's first turn they only walk: they are just in, every time round. One beaten lies there until the street starts over.
    id: GRAY, name: "Man in Gray", acts: [3], role: "minion", hp: 60, getsUp: GETS_UP, triggers: [],
    pattern: cycle([], [action("falls_in_step", "Falls In Step", [attack(5)], "fist"), action("walks_you_round", "Walks You Round the Corner", [attack(8)], "club")]),
  },
];

export const aroundTheBlock: Fight = {
  kase: {
    id: CASE, name: "Around the Block", act: 3, tier: "normal", street: false,
    mech: says("You leave with the health you came with. Every third turn the street starts over, all but the case, and every lead is a day older.", "Until the street starts over", { pic: "again" }, { rule: { id: "laps", turns: 3, grit: 2 } }),
    place: { plate: "bg/case/around_the_block", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(GRAY), slot(GRAY), slot(GRAY), slot(GRAY)],
    waves: [],
    scene: { name: "Cable Street, Ten Past Three", pattern: null },
    beats: [
      together(
        step("which_window", "Which window", [symbols(5, "lens", "lips")], { at: 0.1, pose: "lens", subject: { thing: "the window over him", at: { x: 0.135, lift: 0.48 } } }),
        step("which_door", "Which door", [symbols(5, "boot", "key")], { at: 0.26, pose: "key", subject: { thing: "the second door", at: 0.35 } }),
        step("whats_the_number", "What's the number", [symbols(5, "book", "lens")], { at: 0.3, pose: "book", subject: { thing: "the door he stands by", at: 0.36 } }),
      ),
    ],
    // It gives as it closes what the next lap would, so nobody stays for the lap.
    optional: null, rival: null, onClose: [{ op: "heal", amount: { base: 0, per: 1, of: { count: "mech", id: "case", of: "the health you lost since you came in" } } }], followUps: [], goldTimes: 2,
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_71_around_the_block"), act: 3, kind: "pool", title: "Around the Block", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "I've walked home six times now, and it's still ten past three.",
      by: "bust/drifter",
      story: { channel: "door", circles: ["flats", "street"] },
    },
  ],
  spot: { district: "flats", spot: [0.38, 0.34] },
  story: {
    speaker: "bust/drifter", knows: ["flats", "street"],
    cracked: ["Eleven past! Mister, it's eleven past!"],
    passed: [],
    hands: {},
  },
};
