// The Croupier (docs/yard/four-dollars/fights.md, 57): he turns over your next card. Red, and he hits for what it costs;
// black, and what it costs is yours. What lies on top of the draw pile is the fight, and a deck that looks can choose it.

import type { ActionDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { actionId, caseId, enemyId, leadId, stepKey } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { eliteTake } from "../../act1/cases.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, also, attack, cycle, defeat, exposes, fleeAll, onHard, onceFilled, onTheCase, saysOnHard, step, symbols, together, wave } from "../../dsl.ts";
import { USHER } from "../enemies.ts";

const CASE = caseId("the_croupier");
const ORR = enemyId("valentine_orr");

/** What each energy on the card is worth to him on red. */
const AN_ENERGY = 18;
const AN_ENERGY_ON_HARD = 20;
/** On Hard the house takes this first: a card that costs nothing is no way out of a red, and one dear card on top does not end a healthy run. */
const STAKE = 20;
/** What he offers on turn 1, on Hard: this much energy next turn, and this much more on every red. */
const TO_PLAY_HIGHER = 2;
const RAISED_BY = 14;
const inShort = (each: number, stake: number): string => `Red: ${stake}, +${each} an energy`;
const inFull = (each: number, stake: number): string => `On red, ${stake > 0 ? `you pay ${stake}, and ${each} more for each energy your next card costs` : `what your next card costs hits you, ${each} an energy`}. On black, it's yours.`;
const rule = (each: number, stake = 0): CaseRules => ({ says: { line: inFull(each, stake), short: stake > 0 ? inShort(each, stake) : `Red hits for ${each} an energy`, sign: { pic: "fist", n: stake > 0 ? `+${each}` : each } } });
const topCost = (per: number, base = 0) => ({ base, per, of: { count: "topCost" } }) as const;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const red = onHard([attack(topCost(AN_ENERGY_ON_HARD, STAKE))], action("comes_up_red", "Red: You Pay", [attack(topCost(AN_ENERGY))], "hook"));
/** The same once you play higher. */
const higher = action("comes_up_red_higher", "Red: You Pay", [attack(topCost(AN_ENERGY_ON_HARD, STAKE + RAISED_BY))], "hook");
/** You collect, and he has the rake in his hand: with the wheel looked into it is black every time, and on Hard that is no truce. */
const RAKE = 18;
const raises = onTheCase("lips", action("raises_the_stake", "Raises the Stake", [{ op: "nextEnergy", n: TO_PLAY_HIGHER }, { op: "mech", id: "case", ev: "stake", n: RAISED_BY }]));
const yours = { op: "nextEnergy", n: topCost(1) } as const;
const black = onHard([attack(RAKE), yours], action("comes_up_black", "Black: You Collect", [yours]));
/** The same where red was due and you have looked into his wheel. */
const turned: ActionDef = { ...black, id: actionId("black_for_red") };

const people: readonly EnemyDef[] = [
  {
    id: ORR, name: "Valentine Orr", named: true, acts: [3], role: "elite", hp: 150, getsUp: { after: 2, healthBps: 5000 }, triggers: [],
    // The wheel looked into, it comes up black for the next red.
    pattern: also(cycle([], [red, black], [onceFilled("the_wheel", red, turned), onceFilled("the_wheel", higher, turned)]), raises),
  },
];

const SPINS_ON = { id: "spins_on", turned: turned.id, onHigher: { from: red.id, to: higher.id, line: inFull(AN_ENERGY_ON_HARD, STAKE + RAISED_BY), short: inShort(AN_ENERGY_ON_HARD, STAKE + RAISED_BY) }, onBlack: { moves: [black.id, turned.id], short: "Black: what it costs is yours", sign: { pic: "energy", n: "+1" } } };

export const croupier: Fight = {
  kase: {
    id: CASE, name: "The Croupier", act: 3, tier: "elite", street: false,
    mech: saysOnHard({ ...rule(AN_ENERGY), rule: SPINS_ON }, { ...rule(AN_ENERGY_ON_HARD, STAKE), rule: SPINS_ON }),
    place: { plate: "bg/case/the_croupier", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [{ ...slot(ORR), hardAtIt: raises.id }],
    waves: [wave([slot(USHER)], 3), wave([slot(USHER)], 5)],
    scene: { name: "The Members' Room", pattern: null },
    faceUp: 1,
    beats: [
      together(
        step("the_house_book", "The house book", [symbols(4, "lips", "book")], { at: 0.28, pose: "book", subject: { thing: "the house's table", at: 0.45 }, onFill: [exposes(ORR, 3), fleeAll(USHER)] }),
        step("defeat_orr", "Defeat Valentine Orr", [defeat(ORR)], { at: 0.36, pose: "boot", names: ORR }),
      ),
    ],
    // Filled again for each red (mechanics case/rooms/act3/spins-on.ts): what a lens or a key is for until he falls.
    optional: { key: stepKey("the_wheel"), name: "The wheel", goal: { ...symbols(3, "lens", "key"), hardCount: 4 }, reward: [], does: "his next red comes up black, and the wheel can be looked into again" },
    rival: null, onClose: [eliteTake], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_57_the_croupier"), act: 3, kind: "elite", title: "The Croupier", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "I put my shop on black. It came up black. They told me that was red.",
      by: "bust/cobbler",
      pin: "bust/cobbler",
      story: { channel: "phone" },
    },
  ],
  spot: { district: "crown_hill", spot: [0.65, 0.16] },
  story: {
    speaker: "bust/cobbler", head: "bust/valentine_orr", knows: ["flats"],
    cracked: [],
    hands: {},
  },
};
