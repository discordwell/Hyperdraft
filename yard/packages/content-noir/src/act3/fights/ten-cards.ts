// Ten Cards (docs/yard/four-dollars/fights.md, 73): you wake in a box with the top ten cards of your deck, and they are
// all there is. In the dark each of them counts 1 on the lid, whatever it shows, and the man who sits on it takes one
// through the crack every turn, so it is a matter of counting: which to pitch, which to live on, and which to have in your
// hand when the lid comes off. Energy comes back every turn and pushes too, so nobody is ever left lying there with
// nothing to do.

import type { EnemyDef } from "@yard/core";
import { SYMBOLS, caseId, enemyId, leadId } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, always, cycle, damage, ownPlate, player, says, step, symbols, together } from "../../dsl.ts";

const CASE = caseId("ten_cards");
const LID = enemyId("man_on_the_lid");

const CARDS = 10;
/** How much of your energy is one push. */
const PUSH = 2;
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
    mech: says(`${CARDS} cards, no more to draw. In the dark each counts 1 on the lid, and so does ${PUSH} energy. He takes a card every turn.`, "A card is 1, and he takes 1", { energy: { price: PUSH }, rule: { id: "ten_cards", cards: CARDS, lid: LID } }),
    place: ownPlate(CASE),
    opening: { who: { by: "enemy", enemy: LID }, says: "Lie still, Mr. Sloane. It's paid for." },
    people: [],
    enemies: [slot(LID)],
    waves: [],
    scene: { name: "The Box", pattern: cycle([], [air]), at: { x: 0.5, lift: 0.5 } },
    beats: [
      together(
        step("the_nails", "The nails", [symbols(4, ...SYMBOLS)], { at: 0.3, pose: "force", subject: { thing: "the nails in the lid", at: 0.38 } }),
        step("get_an_arm_loose", "Get an arm loose", [symbols(4, ...SYMBOLS)], { at: 0.2, pose: "boot" }),
        step("which_way_is_up", "Which way is up", [symbols(3, ...SYMBOLS)], { at: 0.4, pose: "lens" }),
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
