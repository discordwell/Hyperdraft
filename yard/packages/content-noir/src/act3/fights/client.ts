// The Client Wants to Go (docs/yard/four-dollars/fights.md, 65): two men in gray gloves are walking over to the man who
// hired you. Stand by and they take him, and you are paid; read him what he signed and he is a friend for life. The one
// they take stands with Ashworth at the last boss.

import type { CardDef, EnemyDef } from "@yard/core";
import { cardId, caseId, enemyId, leadId, stepKey } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, advance, also, attack, cycle, drink, face, gainEnergy, inOrder, says, setFlag, step, symbols, until } from "../../dsl.ts";
import { CASPAR_LUND, owes } from "../../favors.ts";
import { GETS_UP } from "../enemies.ts";
import { LUND_WENT } from "../flags.ts";

const CASE = caseId("the_client_wants_to_go");
const TALL_MAN = enemyId("tall_man_in_gray_gloves");
const LUND = enemyId("caspar_lund");
const SIGNED = stepKey("read_him_what_he_signed");
const DRINK = cardId("a_very_good_drink");

/** How far off he sits, a step a man a turn. */
const STEPS = 6;
/** What he puts in front of each of them when you make a fuss. */
const SHIELD = 12;
const SWING = 17;

const swings = action("in_the_way", "You're in the Way", [attack(SWING)], "fist");
const walks = until("hit", swings, action("walks_over_to_him", "Walks Over to Him", [advance(1)]));
const stops = action("dont_make_a_fuss", "Don't Make a Fuss", [{ op: "gainBlock", amount: SHIELD, target: { sel: "named", enemy: TALL_MAN } }]);
const pours = until("anyHit", stops, action("pours_you_another", "Pours You Another", []));

const glass = (n: number) => face(0, [gainEnergy(n), drink()], ["exhaust"]);
const cards: readonly CardDef[] = [
  { id: DRINK, name: "A Very Good Drink", rarity: "special", archetype: "neutral", type: "skill", symbols: ["lips"], base: glass(1), upgraded: glass(2) },
];

const people: readonly EnemyDef[] = [
  // Once Lund has changed his mind there is nobody to walk to but you.
  { id: TALL_MAN, name: "Tall Man in Gray Gloves", acts: [3], role: "hitter", hp: 90, getsUp: GETS_UP, triggers: [], pattern: also(cycle([], [walks], [{ when: { swap: "stepFilled", step: SIGNED }, from: walks, to: swings }]), swings) },
  {
    id: LUND, name: "Caspar Lund", named: true, acts: [3], role: "hostage", hp: 40, untouchable: true, triggers: [], deals: { card: DRINK },
    traits: [{ id: "your_client", name: "Your client", says: "He's paying you, so you can't hit him. He pours you a drink as your turn starts." }],
    pattern: also(cycle([], [pours]), stops),
  },
];

export const clientWantsToGo: Fight = {
  kase: {
    id: CASE, name: "The Client Wants to Go", act: 3, tier: "normal", street: false,
    mech: says("They only want him. Do nothing, and they take him, and you're paid. Hit one, and that one turns on you.", "Do nothing, and he goes to Ashworth"),
    place: { plate: "bg/case/the_client_wants_to_go", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: LUND }, says: "I sold them my years in 1911, and I enjoyed them. No fuss, please." },
    people: [],
    enemies: [slot(TALL_MAN), slot(TALL_MAN), slot(LUND)],
    waves: [],
    scene: { name: "The Penthouse", pattern: null },
    beats: inOrder(
      step(SIGNED, "Read him what he signed", [symbols(8, "book", "lips")], { at: 0.3, pose: "book" }),
      step("out_by_the_kitchen", "Down in the elevator", [symbols(4, "boot", "key")], { at: 0.18, pose: "boot", faces: "left", subject: { thing: "the elevator", at: 0.08 } }),
    ),
    optional: null,
    rival: { name: "The way to Lund", meter: STEPS, advancedBy: [TALL_MAN], result: [setFlag(LUND_WENT), { op: "getOut", paid: true }] },
    onClose: [], followUps: [],
    pays: [
      { when: [{ cond: "flag", flag: LUND_WENT, set: true }], says: "They take him, and he stands with Ashworth at the last case", gold: { min: 75, max: 95 }, card: false },
      { when: [], says: "He stays", gold: 0, card: true, owes: CASPAR_LUND },
    ],
  },
  enemies: people,
  cards,
  leads: [
    {
      def: { id: leadId("a3_65_the_client_wants_to_go"), act: 3, kind: "pool", title: "The Client Wants to Go", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "Mr. Caspar Lund requires a man for one evening. Some gentlemen are calling. See that nobody makes a fuss. Ninety dollars.",
      by: "bust/night_man",
      story: { channel: "door", circles: ["lantern"] },
    },
  ],
  spot: { district: "lantern_row", spot: [0.58, 0.48] },
  story: {
    speaker: "bust/night_man", knows: ["lantern"],
    cracked: ["Mr. Lund is taking breakfast. He asks what one does after that."],
    passed: ["The elevator is out of order, sir. There's a gentleman in it."],
    swap: [{ when: [{ cond: "flag", flag: LUND_WENT, set: true }], then: { cracked: ["Mr. Lund has gone out, sir. The rooms are to let."] } }],
    hands: {},
  },
};
