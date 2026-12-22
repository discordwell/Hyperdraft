// The Midnight Reading (docs/yard/four-dollars/fights.md, 62): the announcer reads the dearest card in your hand out over
// the air, and a card the whole city has heard cannot be played. What it is still good for is the case.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { GROWS, slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, cycle, inOrder, says, step, symbols, wave } from "../../dsl.ts";
import { LAMPLIGHTER, USHER } from "../enemies.ts";

const CASE = caseId("the_midnight_reading");
const MERRILL = enemyId("guy_merrill");

const people: readonly EnemyDef[] = [
  { id: MERRILL, name: "Guy Merrill", named: true, acts: [3], role: "support", hp: 50, triggers: [], pattern: cycle([], [action("reads_the_next_name", "Reads the Next Name", [])]) },
];

export const midnightReading: Fight = {
  kase: {
    id: CASE, name: "The Midnight Reading", act: 3, tier: "normal", street: false,
    mech: says("He reads your dearest card out on the air: you can't play it this turn. You can still spend it.", "Spend what he reads", { rule: { id: "on_the_air", who: MERRILL, reads: 1, alone: 2 } }),
    grows: GROWS,
    place: { plate: "bg/case/the_roofs", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: MERRILL }, says: "Our next name tonight is... oh, God. Not him." },
    people: [],
    enemies: [slot(USHER), slot(MERRILL)],
    waves: [wave([slot(LAMPLIGHTER), slot(LAMPLIGHTER)], 3)],
    scene: { name: "Station WHRW", pattern: null },
    beats: inOrder(
      // 6 on Hard.
      step("read_them_something_else", "Read them something else", [symbols(5, "book", "lips")], { at: 0.2, pose: "book" }),
      step("cut_the_tower", "Cut the tower", [symbols(5, "key", "boot")], { at: 0.12, pose: "key", faces: "left", subject: { thing: "the mast", at: 0.03 } }),
    ),
    optional: null, rival: null, onClose: [], followUps: [],
    find: { kind: "chant", name: "The last hymn on the air" },
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_62_the_midnight_reading"), act: 3, kind: "pool", title: "The Midnight Reading", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "Guy Merrill's been reading names on the radio since midnight. He's crying, and he can't stop. He's up to the S's.",
      by: "bust/fulton_kid",
      story: { channel: "door", circles: ["press"] },
    },
  ],
  spot: { district: "lantern_row", spot: [0.52, 0.6] },
  story: {
    speaker: "bust/fulton_kid", knows: ["press"],
    cracked: ["It went to a hymn, and then it just went. I never heard the city so quiet."],
    passed: ["They got a new man reading. He's got your voice, Mr. Sloane."],
    hands: {},
  },
};
