// The Wake for Augie Sloane (docs/yard/four-dollars/fights.md, 50), one of the act's openings: five hired mourners hold
// your five best cards. A word gets one back; a beating hands it along the row.

import type { ActionDef, EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { ASHWORTH_PERSON } from "../../act2/people.ts";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, says, step, stoppedBy, symbols, inOrder } from "../../dsl.ts";
import { GETS_UP } from "../enemies.ts";
import { BALL_EXHIBITS } from "../spine.ts";

const CASE = caseId("the_wake_for_augie_sloane");
const MOURNER = enemyId("hired_mourner");

/** What a word does for you, whichever of them hears it (mechanics case/rooms/act3/wake.ts `answered`). */
const does = { name: "Get your card back", says: "It comes back to your hand, free. Next turn he is on his feet.", once: true } as const;

/** What each of the five weeps, along the row, and what he wants to hear. */
const weeps: readonly ActionDef[] = [
  stoppedBy({ symbol: "lips", does }, action("so_young", "So Young", [])),
  stoppedBy({ symbol: "lens", does }, action("so_sudden", "So Sudden", [])),
  stoppedBy({ symbol: "book", does }, action("so_prepaid", "So Prepaid", [])),
  stoppedBy({ symbol: "boot", does }, action("such_nice_shoes", "Such Nice Shoes", [])),
  stoppedBy({ symbol: "key", does }, action("so_near_the_door", "So Near the Door", [])),
];
/** Shown a turn ahead, on whoever is in his chair now and on his feet next turn. */
const stands: ActionDef = { ...action("pays_his_respects", "Pays His Respects", [attack(13)], "fist"), ahead: true };

const people: readonly EnemyDef[] = [
  {
    // In his chair or on his feet is the room's to say (mechanics case/rooms/act3/wake.ts).
    id: MOURNER, name: "Hired Mourner", acts: [3], role: "bruiser", hp: 90, getsUp: GETS_UP, triggers: [],
    pattern: { actions: [stands, ...weeps], opener: [], then: { kind: "cycle", order: [stands.id] }, swaps: [], ruled: true },
  },
];

export const wake: Fight = {
  kase: {
    id: CASE, name: "The Wake for Augie Sloane", act: 3, tier: "normal", street: false,
    // What to do, and no more: who takes the card when he falls is seen as it goes along the row (ADDENDUM-226, 2026-12-23: the longer line had to be read twice).
    mech: says("Give a mourner his symbol. He gives your card back.", "Another stands up every turn", { pic: "arrive", n: "+1" }, { rule: { id: "wake", who: MOURNER, weeps: weeps.map((w) => w.id), stands: stands.id } }),
    place: { plate: "bg/case/the_wake_for_augie_sloane", mirror: false, ways: [] },
    opening: null,
    people: [{ who: ASHWORTH_PERSON, at: { x: 0.075, lift: 0.06 }, figure: "person.ashworth_lectern" }],
    enemies: [slot(MOURNER), slot(MOURNER), slot(MOURNER), slot(MOURNER), slot(MOURNER)],
    waves: [],
    scene: { name: "The Parlor", pattern: null },
    beats: inOrder(
      step("sign_your_own_book", "Sign your own book", [symbols(6, "book", "lens")], { at: 0.3, pose: "book", subject: { thing: "the coffin", at: 0.45 } }),
      step("serve_the_papers", "Serve the papers", [symbols(6, "boot", "lips")], {
        at: 0.2, pose: "lips", faces: "left", subject: { person: ASHWORTH_PERSON },
        startFrom: [{ flags: BALL_EXHIBITS, amount: 1, cap: 3 }],
      }),
    ),
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  leads: [
    {
      opens: true,
      def: { id: leadId("a3_50_the_wake_for_augie_sloane"), act: 3, kind: "pool", title: "The Wake for Augie Sloane", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [...BALL_EXHIBITS] },
      says: "You're in the paper, mister. You're dead. Ashworth bought the flowers.",
      by: "bust/dot",
      story: { channel: "phone", circles: ["hill"] },
    },
  ],
  spot: { district: "flats", spot: [0.38, 0.52] },
  story: {
    speaker: "bust/dot", knows: ["hill", "press"],
    cracked: [],
    hands: {},
  },
};
