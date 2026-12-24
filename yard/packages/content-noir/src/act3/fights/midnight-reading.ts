// The Midnight Reading (docs/yard/four-dollars/fights.md, 62): the announcer reads the dearest card in your hand out over
// the air, and a card the whole city has heard cannot be played. What it is still good for is the case, or the man who has
// come for whoever was named: another name, from anybody with the lips for it, and he goes looking elsewhere that turn.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, cycle, nextTurn, onHard, says, step, stoppedBy, symbols, together, wave } from "../../dsl.ts";
import { GETS_UP, usherOf } from "../enemies.ts";

const CASE = caseId("the_midnight_reading");
const MERRILL = enemyId("guy_merrill");
const DOORMAN = enemyId("usher_at_the_station");
const CALLER = enemyId("lamplighter_for_the_name");

/** His one move, stopped by what the first step asks: each turn the same card is a part of the case or a turn without him. */
const comes = stoppedBy({ symbol: "lips" }, onHard([attack(33)], action("comes_for_the_name", "Comes for the Name", [attack(12)], "club")));

const people: readonly EnemyDef[] = [
  usherOf(DOORMAN),
  { id: MERRILL, name: "Guy Merrill", named: true, acts: [3], role: "support", hp: 75, triggers: [], pattern: cycle([], [action("reads_the_next_name", "Reads the Next Name", [])]) },
  { id: CALLER, name: "Lamplighter", acts: [3], role: "hitter", hp: 41, getsUp: GETS_UP, triggers: [], pattern: cycle([], [comes]) },
];

export const midnightReading: Fight = {
  kase: {
    id: CASE, name: "The Midnight Reading", act: 3, tier: "normal", street: false,
    mech: says("As you draw your hand, he reads its dearest card out on the air: you can't play it this turn. You can still spend it.", "Spend what he reads", { pic: "at_the_microphone" }, { rule: { id: "on_the_air", who: MERRILL, reads: 1, alone: 2 } }),
    place: { plate: "bg/case/the_midnight_reading", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(DOORMAN), slot(MERRILL)],
    waves: [wave([slot(CALLER)], 4, undefined, { hardFromTheStart: true })],
    scene: { name: "Station WHRW", pattern: null },
    // On Hard there is a step more, and each opens the turn after the one before it, so it lasts three turns at least: a deck
    // quick with symbols had the two of them in two, before anybody here had cost it a thing.
    beats: [
      together(step("read_them_something_else", "Read them something else", [symbols(5, "book", "lips")], { at: 0.2, pose: "book", subject: { thing: "the mast", at: { x: 0.5, lift: 0.1 } } })),
      nextTurn(step("cut_the_tower", "Cut the tower", [symbols(4, "key", "boot")], { at: 0.34, pose: "key", subject: { thing: "the mast", at: 0.42 } })),
    ],
    hardBeats: [nextTurn(step("take_the_list", "Take the list from him", [symbols(3, "book", "lips")], { at: 0.5, pose: "lips" }))],
    optional: null, rival: null, onClose: [], followUps: [],
    find: { kind: "chant", name: "The last hymn on the air" },
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_62_the_midnight_reading"), act: 3, kind: "pool", title: "The Midnight Reading", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "Guy Merrill's been reading names on the radio since midnight, and he can't stop. He's up to the S's.",
      by: "bust/fulton_kid",
      story: { channel: "door", circles: ["press"] },
    },
  ],
  spot: { district: "lantern_row", spot: [0.52, 0.6] },
  story: {
    speaker: "bust/fulton_kid", knows: ["press"],
    cracked: [],
    hands: {},
  },
};
