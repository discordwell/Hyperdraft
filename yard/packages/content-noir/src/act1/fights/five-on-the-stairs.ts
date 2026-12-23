// Five on the Stairs (fights.md 13): the iron stairs of the El, one man wide. Only the front man reaches you and only he
// is reached, and he hits harder for each man behind him.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { action, attack, inOrder, says, step, symbols } from "../../dsl.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const TOUGH = enemyId("cable_street_tough");
const HEAVY = enemyId("cable_street_heavy");
const ROARKE = enemyId("tiny_roarke");
const CASE = caseId("five_on_the_stairs");

const HITS = 4, EACH = 2;
const swings = action("top_of_the_stairs", "Top of the Stairs", [attack(HITS)], "fist");
const waits = action("next_in_line", "Next in Line", []);
/** Who swings and who waits is the room's to say (mechanics case/rooms/act1/stairs.ts). */
const inLine: EnemyDef["pattern"] = { actions: [waits, swings], opener: [], then: { kind: "cycle", order: [waits.id] }, swaps: [], ruled: true };

export const fiveOnTheStairs: Fight = {
  enemies: [
    { id: TOUGH, name: "Cable Street Tough", acts: [1], role: "minion", hp: 16, triggers: [], pattern: inLine },
    { id: HEAVY, name: "Cable Street Heavy", acts: [1], role: "minion", hp: 20, triggers: [], pattern: inLine },
    { id: ROARKE, name: "Tiny Roarke", named: true, acts: [1], role: "bruiser", hp: 40, triggers: [], pattern: inLine },
  ],
  case: {
    id: CASE, name: "Five on the Stairs", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`Only the front man can be hit, and only he hits: ${HITS}, and ${EACH} more for each man behind him.`, `The front man: ${HITS}, and ${EACH} for each behind`, {
      rule: { id: "the_stairs", each: EACH, swings: swings.id, waits: waits.id },
    }),
    place: { plate: "bg/case/twelve_dollars_and_a_watch", mirror: true, ways: [] },
    opening: { who: { by: "enemy", enemy: ROARKE }, says: "One at a time, boys. Plenty of him." },
    people: [],
    enemies: [slot(TOUGH), slot(HEAVY), slot(ROARKE), slot(TOUGH), slot(HEAVY)],
    waves: [],
    scene: { name: "The Cable Street El", pattern: null },
    beats: inOrder(
      step("the_gate_behind_you", "The gate behind you", [symbols(5, "key", "lens")], { at: 0.1, pose: "force", faces: "left", subject: { thing: "the gate", at: 0.03 } }),
      step("over_the_tracks", "Over the tracks", [symbols(3, "boot", "key")], { at: 0.3, pose: "boot" }),
    ),
    optional: null, rival: null, onClose: [], followUps: [],
  },
  lead: {
    id: leadId("a1_five_on_the_stairs"), act: 1, kind: "pool", title: "Five on the Stairs",
    lifespan: 3, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Mack left something for you in a locker at Cable Street station. Five of the Ragman's boys are coming up the stairs for it.", by: "bust/motorman" },
  where: { district: "flats", spot: [0.39, 0.2] },
  close: {
    speaker: "bust/motorman", knows: ["rail", "street"],
    cracked: ["Over the third rail, in those shoes? I'd have held the train."],
    passed: ["Five of them, down my stairs. I had to go around."],
    hands: {},
  },
  comes: { channel: "phone", circles: ["rail", "street"] },
};
