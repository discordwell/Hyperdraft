// Ten Cards (docs/yard/four-dollars/fights.md, 73): you wake in a box with the top ten cards of your deck, and they are
// all there is. Which to pitch, which to live on, and which to have in your hand when the lid comes off. Energy comes back
// every turn and pushes too, so nobody is ever left lying there with nothing to do.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { GROWS, slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, always, cycle, damage, ownPlate, player, says, step, symbols, together } from "../../dsl.ts";

const CASE = caseId("ten_cards");
const LID = enemyId("man_on_the_lid");
const NAILS = stepKey("the_nails");

const CARDS = 10;
/** What the nails ask less with nobody sitting on them. */
const LESS = 6;
/** The air: this much as the second turn ends, and so much more every turn. */
const AIR = 8;
const THINNER = 5;
const air = action("the_air_goes", "The Air Goes", [damage({ base: AIR - 2 * THINNER, per: THINNER, of: { count: "turn" } }, { target: player })], "earth");

const people: readonly EnemyDef[] = [
  { id: LID, name: "The Man on the Lid", named: true, acts: [3], role: "bruiser", hp: 70, triggers: [], pattern: always("sits", "Sits", []) },
];

export const tenCards: Fight = {
  kase: {
    id: CASE, name: "Ten Cards", act: 3, tier: "normal", street: false,
    dealt: CARDS, shut: true,
    mech: says(`You have ${CARDS} cards, and will draw no more. Energy opens the lid too: 1 puts 1 on a step.`, `${CARDS} cards. Energy fills too`, { energy: { price: 1 }, rule: { id: "ten_cards", cards: CARDS, lid: LID, nails: NAILS, less: LESS } }),
    grows: GROWS,
    place: ownPlate(CASE),
    opening: { who: { by: "enemy", enemy: LID }, says: "Lie still, Mr. Sloane. It's paid for." },
    people: [],
    enemies: [slot(LID)],
    waves: [],
    scene: { name: "The Box", pattern: cycle([], [air]), at: { x: 0.5, lift: 0.5 } },
    beats: [
      together(
        // 8 on Hard.
        step(NAILS, "The nails", [symbols(7, "key", "boot")], { at: 0.3, pose: "force", subject: { thing: "the nails in the lid", at: 0.38 } }),
        step("get_an_arm_loose", "Get an arm loose", [symbols(5, "boot", "lens")], { at: 0.2, pose: "boot" }),
        step("which_way_is_up", "Which way is up", [symbols(5, "lens", "lips", "book")], { at: 0.4, pose: "lens" }),
      ),
    ],
    optional: null, rival: null, onClose: [{ op: "reward", grant: { grant: "deck", does: "upgrade", n: 1, held: true } }], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_73_ten_cards"), act: 3, kind: "pool", title: "Ten Cards", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "There's a box up at Harrow Hill with your name on it, Mr. Sloane. It isn't a new box. Somebody ought to look inside.",
      by: "bust/night_man",
      story: { channel: "phone", circles: ["morgue"] },
    },
  ],
  spot: { district: "narrows", spot: [0.3, 0.66] },
  story: {
    speaker: "bust/night_man", knows: ["morgue"],
    cracked: ["You left the lid off. There's a different name on it this morning."],
    passed: ["They buried it Tuesday. It was heavy, for an empty box."],
    hands: {},
  },
};
