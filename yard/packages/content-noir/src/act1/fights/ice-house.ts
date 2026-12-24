// The Ice House (fights.md 21): nothing melts in here. Block stays from turn to turn, yours and theirs, so a Duck on
// the first turn is still there on the fourth, and so is every coat of ice the foreman puts on his men.

import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, allEnemies, attack, cycle, inOrder, says, step, symbols, wave } from "../../dsl.ts";
import { GOON } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const SKOG = enemyId("arne_skog");
const CASE = caseId("the_ice_house");

const stack = action("stacks_the_ice", "Stacks the Ice", [{ op: "gainBlock", amount: 5, target: allEnemies }]);
const tongs = action("the_tongs", "The Tongs", [attack(9)], "hook");

export const iceHouse: Fight = {
  enemies: [{ id: SKOG, name: "Arne Skog", named: true, acts: [1], role: "hitter", hp: 34, triggers: [], pattern: cycle([], [stack, tongs]) }],
  case: {
    id: CASE, name: "The Ice House", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says("Nothing melts in here: Block stays from turn to turn. Theirs too.", "Block stays", { rule: { id: "block_stays" } }),
    place: { plate: "bg/case/the_ice_house", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: SKOG }, says: "Close the door. You're letting the summer in." },
    people: [],
    enemies: [slot(SKOG), slot(GOON)],
    waves: [wave([slot(GOON)], 3)],
    scene: { name: "Front Street, Among the Blocks", pattern: null },
    beats: inOrder(
      step("which_block_hes_in", "Which block he's in", [symbols(4, "lens", "book")], { at: 0.38, pose: "lens", subject: { thing: "the man in the ice", at: 0.485 } }),
      step("get_the_tongs_under_it", "Get the tongs under it", [symbols(4, "boot", "key")], { at: 0.4, pose: "boot" }),
    ),
    optional: null, rival: null, onClose: [], followUps: [],
  },
  lead: {
    id: leadId("a1_the_ice_house"), act: 1, kind: "pool", title: "The Ice House",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "There's a fella froze in block nineteen, down the ice house. You can read his watch.", by: "bust/road_kid" },
  where: { district: "narrows", spot: [0.34, 0.7] },
  close: {
    speaker: "bust/road_kid", knows: ["docks", "street"],
    cracked: ["His watch says ten past three. It'll say that a while yet."],
    passed: ["You left four men on the ice and the one in it where he was."],
    hands: {},
  },
  comes: { channel: "door", circles: ["docks", "street"] },
};
