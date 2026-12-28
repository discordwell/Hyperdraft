// The Back Room at Dunphy's (fights.md 9): what you don't use is your poker hand. The dear cards you hold back are the
// play. Silk Dunphy says how dear they have to be, and asks a little less every turn.

import { caseId, enemyId, leadId } from "@yard/core";
import { action, cycle, deed, rewritten, says, step, symbols, together } from "../../dsl.ts";
import { GOON } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const SILK = enemyId("silk_dunphy");
const CASE = caseId("the_back_room_at_dunphys");
/** Its name in a run saved when it asked for three hands won. */
const TABLE = "win_three_pots";
const NUMBERS = [7, 6, 5, 4, 3];

export const dunphys: Fight = {
  enemies: [{
    id: SILK, name: "Silk Dunphy", named: true, acts: [1], role: "minion", hp: 45, triggers: [],
    pattern: cycle([], [action("deals", "Deals", [])]),
  }],
  case: {
    id: CASE, name: "The Back Room at Dunphy's", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(["End a turn with cards left in your hand that together cost his number or more, and you clean him out. His number drops by 1 every turn.", `It starts at ${NUMBERS[0]} and stops at ${NUMBERS.at(-1)}.`], "Your unused cards are your hand", { pic: "hand" }, {
      rule: { id: "his_number", who: SILK, step: TABLE, to: rewritten("Open his cash drawer", [symbols(5, "lens", "key")]), numbers: NUMBERS },
    }),
    place: { plate: "bg/case/the_back_room_at_dunphys", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(SILK), slot(GOON), slot(GOON)],
    waves: [],
    scene: { name: "The Back Room", pattern: null },
    beats: [together(step(TABLE, "Clean him out", [symbols(8, "lens", "key"), deed("win one hand", "a hand", { did: "rule" }, 1, { pic: "hand" })], { at: 0.4, pose: "lens", subject: { thing: "the card table", at: { x: 0.47, lift: 0.15 } } }))],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  lead: {
    id: leadId("a1_the_back_room_at_dunphys"), act: 1, kind: "pool", title: "The Back Room at Dunphy's",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Silk Dunphy never lost a hand of cards in his life.", by: "bust/nightbird" },
  where: { district: "lantern_row", spot: [0.53, 0.62] },
  close: {
    speaker: "bust/nightbird", knows: ["lantern", "street"],
    cracked: [],
    hands: {},
  },
  comes: { channel: "phone", circles: ["lantern", "street"] },
};
