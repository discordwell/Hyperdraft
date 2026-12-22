// Dutch Albrecht's Funeral (docs/yard/four-dollars/fights.md, 46): every gun in Harrow is in one chapel, in black, and
// nobody will go first until the service is over. A man with enough on his mind blames the one beside him.

import type { ActionDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { action, always, apply, attack, butNot, damage, inOrder, says, self, step, symbols, until, untilRuled } from "../../dsl.ts";
import type { Fight } from "../fight.ts";

const FUNERAL = caseId("dutch_albrechts_funeral");
const DUTCHS_MAN = enemyId("dutchs_torpedo");
const NARROWS_MAN = enemyId("narrows_man");
const OTTO = enemyId("cousin_otto");

/** How much Shaken and Exposed on one man starts it. */
const BLAME = 3;
/** How many turns the service lasts. */
const SERVICE = 4;

/** Both gangs, sitting turn about: each man has a name, so that each can be swung at. */
const DUTCHS = ["Lefty", "Mr. Schultz"] as const;
const NARROWS = ["Tully", "Big Ned"] as const;

const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const idOf = (name: string): string => name.toLowerCase().replaceAll(/[^a-z]+/g, "_");
const at = (enemy: EnemyId, names: readonly string[], id: string, called: string, n: number, times: number, how: "gun" | "club"): readonly ActionDef[] =>
  names.map((name) => action(`${id}_${idOf(name)}`, called, [damage(n, { times, target: { sel: "named", enemy, cast: name } })], how));
const movesOf = (names: readonly string[], actions: readonly ActionDef[]) => Object.fromEntries(names.map((n, i) => [n, actions[i]!.id]));

const lets = at(NARROWS_MAN, NARROWS, "lets_him_have_it", "Lets Him Have It", 3, 3, "gun");
const kneeler = at(DUTCHS_MAN, DUTCHS, "the_kneeler", "The Kneeler", 9, 1, "club");
const stands = action("hat_in_hand", "Hat in Hand", []);
/** He sits there getting angrier, and if you hit anybody he comes for you. */
const mourner = (id: EnemyId, name: string, hp: number, comes: ActionDef, swings: readonly ActionDef[]): EnemyDef =>
  ({ id, name, acts: [2], role: "bruiser", hp, triggers: [], pattern: untilRuled(butNot([OTTO], until("anyHit", comes, action("mourns", "Mourns", [apply("grit", 1, self)]))), comes, stands, ...swings) });

const comesShooting = action("comes_for_you_shooting", "Comes for You", [attack(3, 3)], "gun");
const comesSwinging = action("comes_for_you_swinging", "Comes for You", [attack(8)], "club");

export const dutchAlbrechtsFuneral: Fight = {
  kase: {
    id: FUNERAL, name: "Dutch Albrecht's Funeral", act: 2, tier: "normal", street: false,
    mech: says(`They all come for you if you hit a mourner, or once the service ends on turn ${SERVICE}. ${BLAME} Shaken or Exposed on one, and the two gangs go for each other.`, "Don't hit a mourner", {
      rule: {
        id: "blame", blame: BLAME, service: SERVICE, comes: { [DUTCHS_MAN]: comesShooting.id, [NARROWS_MAN]: comesSwinging.id },
        sides: [
          { who: DUTCHS_MAN, against: [NARROWS_MAN], at: movesOf(NARROWS, lets), alone: stands.id },
          { who: NARROWS_MAN, against: [DUTCHS_MAN], at: movesOf(DUTCHS, kneeler), alone: stands.id },
        ],
      },
    }),
    place: { plate: "bg/case/dutch_albrechts_funeral", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: NARROWS_MAN, cast: NARROWS[0] }, says: "He looks good. Better than he looked." },
    people: [],
    enemies: [cast(DUTCHS_MAN, DUTCHS[0]), cast(NARROWS_MAN, NARROWS[0]), cast(DUTCHS_MAN, DUTCHS[1]), cast(NARROWS_MAN, NARROWS[1]), slot(OTTO)],
    waves: [],
    scene: { name: "The Chapel", pattern: null },
    beats: inOrder(
      step("pay_your_respects", "Pay your respects", [symbols(3, "lips", "book")], { at: 0.28, pose: "lips" }),
      step("look_in_the_coffin", "Look in the coffin", [symbols(4, "lens", "key")], { at: 0.3, pose: "lens", subject: { thing: "the coffin", at: 0.4 } }),
      step("walk_out_slow", "Walk out slow", [symbols(3, "boot", "key")], { at: 0.14, pose: "boot", faces: "left", subject: { thing: "the chapel door", at: 0.04 } }),
    ),
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "What was in the coffin", gold: { min: 18, max: 26 }, card: false, gives: [{ grant: "card", tier: "elite" }] }],
  },
  enemies: [
    mourner(DUTCHS_MAN, "Dutch's Torpedo", 24, comesShooting, lets),
    mourner(NARROWS_MAN, "Narrows Man", 28, comesSwinging, kneeler),
    {
      id: OTTO, name: "Cousin Otto", named: true, acts: [2], role: "bruiser", hp: 34, triggers: [],
      traits: [{ id: "nobody_minds", name: "Nobody minds", says: "He's drunk, and he doesn't know the rules. Hit him all you like." }],
      pattern: always("sings_and_swings", "Sings and Swings", [attack(10)], "bottle"),
    },
  ],
  leads: [
    {
      def: { id: leadId("a2_46_dutch_albrechts_funeral"), act: 2, kind: "pool", title: "Dutch Albrecht's Funeral", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: FUNERAL }, reads: [] },
      says: "They're burying Dutch at four. The combination to his safe is going down with him, in his vest pocket. Wear black.",
      by: "bust/night_man",
      story: { channel: "phone", circles: ["lantern", "street"] },
    },
  ],
  spot: { district: "lantern_row", spot: [0.37, 0.61] },
  story: {
    speaker: "bust/night_man", knows: ["lantern", "street"],
    cracked: ["Lovely service. They're still looking for the other shoe."],
    hands: {},
  },
};
