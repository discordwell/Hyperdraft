// The Back Room at Dunphy's (fights.md 9): what you don't use is your poker hand. The dear cards you hold back are the
// play, and Silk Dunphy says each turn how dear.

import { caseId, enemyId, leadId } from "@yard/core";
import { action, cycle, deed, rewritten, says, step, symbols, together } from "../../dsl.ts";
import { GOON } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const SILK = enemyId("silk_dunphy");
const CASE = caseId("the_back_room_at_dunphys");
const TABLE = "win_three_pots";
const POTS = 3, POT = 8, STAKE = 4;

export const dunphys: Fight = {
  enemies: [{
    id: SILK, name: "Silk Dunphy", named: true, acts: [1], role: "minion", hp: 45, triggers: [],
    pattern: cycle([], [action("deals", "Deals", [])]),
  }],
  case: {
    id: CASE, name: "The Back Room at Dunphy's", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`As your turn ends, add up what the cards left in your hand cost. Reach his number and you win $${POT}. Miss it and you pay $${STAKE}.`, "Your unused cards are your hand", { pic: "hand" }, {
      rule: { id: "his_number", who: SILK, step: TABLE, to: rewritten("Open his cash drawer", [symbols(5, "lens", "key")]), numbers: [3, 4, 5, 4, 5], pot: POT, stake: STAKE },
    }),
    place: { plate: "bg/case/the_back_room_at_dunphys", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(SILK), slot(GOON), slot(GOON)],
    waves: [],
    scene: { name: "The Back Room", pattern: null },
    beats: [together(step(TABLE, "Clean him out", [symbols(8, "lens", "key"), deed(`${POTS} pots won`, "pot", { did: "rule" }, POTS, { pic: "hand" })], { at: 0.4, pose: "lens", subject: { thing: "the card table", at: { x: 0.47, lift: 0.15 } } }))],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "Beside what you win", gold: 0, card: true }],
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
