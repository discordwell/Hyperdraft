// The Powder Shed (docs/yard/four-dollars/fights.md, 35): a powder man puts a lit stick in your hand every turn. Throw it
// at somebody, or pitch it at the wall, before the turn is out.

import type { CardDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { cardId, caseId, enemyId, leadId } from "@yard/core";
import { always, damage, face, inOrder, player, says, step, symbols, wave } from "../../dsl.ts";
import { SANDHOG, TORPEDO } from "../enemies.ts";
import { GROWS } from "../../act1/fights/fight.ts";
import type { Fight } from "../fight.ts";

const THE_POWDER_SHED = caseId("the_powder_shed");
const RUSK = enemyId("halfhand_rusk");
const LIT_STICK = cardId("lit_stick");

const BLAST = 18;
/** The turn he starts on two at a time. */
const TWO_FROM = 3;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const stick = (thrown: number) => face(1, [damage(thrown)], ["exhaust"], [damage(BLAST, { target: player })]);
const cards: readonly CardDef[] = [
  { id: LIT_STICK, name: "Lit Stick", rarity: "special", archetype: "neutral", type: "attack", symbols: ["boot"], base: stick(BLAST), upgraded: stick(24) },
];

const people: readonly EnemyDef[] = [
  {
    id: RUSK, name: "Halfhand Rusk", acts: [2], role: "powder man", hp: 50, named: true, triggers: [], deals: { card: LIT_STICK, more: { from: TWO_FROM, n: 2 } },
    traits: [{ id: "hands_you_cards", name: "Catch", says: `He puts a Lit Stick in your hand as your turn starts, and two from turn ${TWO_FROM}.` }],
    pattern: always("lights_another", "Lights Another", []),
  },
];

export const powderShed: Fight = {
  kase: {
    id: THE_POWDER_SHED, name: "The Powder Shed", act: 2, tier: "normal", street: false, grows: GROWS,
    mech: says(`Lit Stick: 1 energy, ${BLAST} to one man. In your hand when the turn ends, it's ${BLAST} to you.`, "Don't hold a Lit Stick"),
    place: { plate: "bg/case/pour_night", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: RUSK }, says: "Catch." },
    people: [],
    enemies: [slot(RUSK), slot(SANDHOG), slot(TORPEDO)],
    waves: [wave([slot(SANDHOG)], 3)],
    scene: { name: "The Powder Shed", pattern: null },
    beats: inOrder(
      step("the_back_wall", "The back wall", [symbols(5, "boot", "lens")], { at: 0.2, pose: "boot" }),
      step("the_companys_seal", "The company's seal", [symbols(4, "key", "book")], { at: 0.32, pose: "book" }),
    ),
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  cards,
  leads: [
    {
      def: { id: leadId("a2_35_the_powder_shed"), act: 2, kind: "pool", title: "The Powder Shed", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: THE_POWDER_SHED }, reads: [] },
      says: "They say we stole the company's powder. It's all in a shed behind the Cut, and Halfhand Rusk's in there with it.",
      by: "bust/nell",
      story: { channel: "door", circles: ["cut"] },
    },
  ],
  spot: { district: "cut", spot: [0.55, 0.71] },
  story: {
    speaker: "bust/nell", knows: ["cut"],
    cracked: ["Every box has the company's own seal on it! They stole it from themselves."],
    passed: ["That's the powder, all right. Now stand back from it."],
    hands: {},
  },
};
