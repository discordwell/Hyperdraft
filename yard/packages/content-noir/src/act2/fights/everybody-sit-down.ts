// Everybody Sit Down (docs/yard/four-dollars/fights.md, 39): five people in a drawing room, and one of them did it. They
// sit while you talk, until dinner. The one you name has the last word, and it is a bigger one the longer you have talked.

import type { ActionDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { action, attack, says, step, symbols, together, until, untilRuled } from "../../dsl.ts";
import type { Fight } from "../fight.ts";

const SIT_DOWN = caseId("everybody_sit_down");
const JULIAN = enemyId("julian_voorhees");
const MOTHER = enemyId("mrs_voorhees");
const COUSIN_1 = enemyId("voorhees_cousin_1");
const COUSIN_2 = enemyId("voorhees_cousin_2");
const DOCTOR = enemyId("family_doctor");
const NAMED = "it_was_you_julian";

/** What he fires for, and what each turn of talk puts on it. */
const SHOT = 16;
const TALK = 5;
/** The turn dinner is served, and what each of them does to you on their feet. */
const DINNER = 5;
const UP = 6;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const fires = action("fires", "Fires", [attack({ base: SHOT, per: TALK, of: { count: "turn" } })], "gun");
/** Everybody sits, but for a turn in which one of them is hit. */
const guest = (id: EnemyId, name: string, up: ActionDef, ...more: ActionDef[]): EnemyDef =>
  ({ id, name, acts: [2], role: "bruiser", hp: 30, named: true, triggers: [], pattern: untilRuled(until("anyHit", up, action("sits", "Sits", [])), up, ...more) });
const poker = action("the_poker", "The Poker", [attack(UP)], "club");
const decanter = action("the_decanter", "The Decanter", [attack(UP)], "bottle");
const golfClub = action("a_golf_club", "A Golf Club", [attack(UP)], "club");
const ridingCrop = action("a_riding_crop", "A Riding Crop", [attack(UP)], "club");
const blackBag = action("his_black_bag", "His Black Bag", [attack(UP)], "club");

export const everybodySitDown: Fight = {
  kase: {
    id: SIT_DOWN, name: "Everybody Sit Down", act: 2, tier: "normal", street: false,
    mech: says(`Name him, and he fires before it's over: ${SHOT}, and ${TALK} more for each turn you've talked. On turn ${DINNER} dinner is served, and they all get up.`, `He fires for ${SHOT}, and ${TALK} a turn`, {
      rule: { id: "last_word", who: JULIAN, fires: fires.id, shot: SHOT, talk: TALK, dinner: DINNER, up: { [DOCTOR]: blackBag.id, [COUSIN_1]: golfClub.id, [MOTHER]: decanter.id, [COUSIN_2]: ridingCrop.id, [JULIAN]: poker.id } },
    }),
    // Turned round: the glass stands on Augie's side.
    place: { plate: "bg/case/everybody_sit_down", mirror: true, ways: [] },
    opening: { who: { by: "enemy", enemy: MOTHER }, says: "Do be quick, Mr. Sloane. Dinner is at eight." },
    people: [],
    enemies: [slot(DOCTOR), slot(COUSIN_1), slot(MOTHER), slot(COUSIN_2), slot(JULIAN)],
    waves: [],
    scene: { name: "The Drawing Room", pattern: null },
    beats: [
      together(
        step("the_glass", "The glass", [symbols(3, "lens", "key")], { at: 0.2, pose: "lens", subject: { thing: "the glass on the little table", at: 0.265 } }),
        step("the_alibi", "The alibi", [symbols(3, "lips", "book")], { at: 0.32, pose: "lips" }),
      ),
      together(step(NAMED, "It was you, Julian", [symbols(2, "boot", "lens", "lips", "key", "book")], { at: 0.36, pose: "lips", names: JULIAN })),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "From the family, for your silence", gold: { min: 16, max: 24 }, card: false, gives: [{ grant: "card", tier: "elite" }] }],
  },
  enemies: [
    guest(DOCTOR, "The Family Doctor", blackBag),
    guest(COUSIN_1, "Cousin Pieter", golfClub),
    guest(MOTHER, "Mrs. Voorhees", decanter),
    guest(COUSIN_2, "Cousin Anneke", ridingCrop),
    guest(JULIAN, "Julian Voorhees", poker, fires),
  ],
  leads: [
    {
      def: { id: leadId("a2_39_everybody_sit_down"), act: 2, kind: "pool", title: "Everybody Sit Down", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: SIT_DOWN }, reads: [] },
      says: "Old Mr. Voorhees drank something. They are all in the drawing room, sir, and nobody has cried yet.",
      by: "bust/housekeeper",
      story: { channel: "door", circles: ["hill", "house"] },
    },
  ],
  spot: { district: "crown_hill", spot: [0.89, 0.45] },
  story: {
    speaker: "bust/housekeeper", knows: ["hill", "house"],
    cracked: ["Mrs. Voorhees asks if you would use the side door. She still wants dinner at eight."],
    hands: {},
  },
};
