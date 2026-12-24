// Air (docs/yard/four-dollars/fights.md, 47): a dive under Pier Six on one tank. Ten energy for the whole case, none of it
// comes back, and you may come up from any deck with what you have.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, personId, stepKey, trial } from "@yard/core";
import { action, attack, cycle, gainBlock, inOrder, says, step, symbols, wave } from "../../dsl.ts";
import { BLACK_GLASS_SLAB } from "../../exhibits.ts";
import type { Fight } from "../fight.ts";

const AIR = caseId("air");
const PIER_DIVER = enemyId("pier_diver");
/** He minds the hose from a rowboat, and talks down it. */
const HOSE_MAN = personId("man_on_the_hose");
const FIRST_DECK = "the_first_deck";
const HOLD = "the_hold";
const TRUNK = "what_the_divers_came_for";
const STRONGROOM = "the_strongroom", CABIN = "the_captains_cabin", KEEL = "under_the_keel";

/** The tank: energy for the whole dive. */
const TANK = 10;
/** A dive takes six turns. From this one on the turn itself takes air, 1 more each time. */
const THINS = 8;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const got = (key: string) => [{ cond: "stepDone" as const, step: stepKey(key) }];
const gold = { min: 14, max: 20 };

const diver: EnemyDef = {
  id: PIER_DIVER, name: "Diver", acts: [2], role: "bruiser", hp: 42, triggers: [],
  pattern: cycle([], [action("the_knife", "The Knife", [attack(8)], "knife"), action("lead_boots", "Lead Boots", [attack(5), gainBlock(8)], "fist")]),
};

export const air: Fight = {
  kase: {
    id: AIR, name: "Air", act: 2, tier: "normal", street: false,
    mech: says(trial("air") ? `${TANK} energy for the whole dive. Go as deep as you like: below the trunk every turn takes 3 of it. Going up takes a turn.` : `${TANK} energy, and it doesn't refill. From turn ${THINS}, every turn takes some too. Going up takes a turn.`, `${TANK} energy for the whole dive`, { pic: "diving_dress" }, { rule: { id: "tank", energy: TANK, up: FIRST_DECK, thins: THINS } }),
    place: { plate: "bg/case/air", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(PIER_DIVER)],
    waves: [wave([slot(PIER_DIVER)], 3), wave([slot(PIER_DIVER)], 5)],
    scene: { name: "Under Pier Six", pattern: null },
    beats: inOrder(
      step(FIRST_DECK, "The first deck", [symbols(2, "boot", "lens", "lips", "key", "book")], { at: 0.24, pose: "look", subject: { thing: "the wheelhouse", at: 0.42 } }),
      step(HOLD, "The hold", [symbols(4, "key", "boot")], { at: 0.34, pose: "key", subject: { thing: "the hatch", at: 0.46 } }),
      step(TRUNK, "What the divers came for", [symbols(trial("air") ? 3 : 4, "lens", "key")], { at: 0.36, pose: "lens", subject: { thing: "the hatch", at: 0.46 } }),
      ...(trial("air") ? [
        step(STRONGROOM, "The strongroom", [symbols(6, "key", "boot")], { at: 0.34, pose: "key" }),
        step(CABIN, "The captain's cabin", [symbols(8, "lens", "book")], { at: 0.34, pose: "lens" }),
        step(KEEL, "Under the keel", [symbols(10, "boot", "lens", "lips", "key", "book")], { at: 0.34, pose: "look" }),
      ] : []),
    ),
    // Open once the first deck is done (mechanics case/rooms/act2/tank.ts).
    optional: { key: stepKey("blow_the_tanks"), name: "Blow the tanks", goal: symbols(1, "boot", "lens", "lips", "key", "book"), reward: [{ op: "mech", id: "case", ev: "goes_up", n: 1 }], does: "you go up with what you have", asked: true },
    rival: null, onClose: [], followUps: [],
    // Beating the divers gets you nothing: what they came for is still down there.
    shut: true,
    pays: [
      ...(trial("air") ? [
        { when: got(KEEL), says: "Under the keel", gold: { min: 90, max: 110 }, card: true, relic: true, gives: [{ grant: "exhibit" as const, flag: BLACK_GLASS_SLAB }] },
        { when: got(CABIN), says: "The captain's cabin", gold: { min: 60, max: 70 }, card: true, relic: true, gives: [{ grant: "exhibit" as const, flag: BLACK_GLASS_SLAB }] },
        { when: got(STRONGROOM), says: "The strongroom", gold: { min: 35, max: 45 }, card: true, relic: true, gives: [{ grant: "exhibit" as const, flag: BLACK_GLASS_SLAB }] },
      ] : []),
      { when: got(TRUNK), says: "What the divers came for", gold, card: true, relic: true, gives: [{ grant: "exhibit", flag: BLACK_GLASS_SLAB }] },
      { when: got(HOLD), says: "The hold", gold, card: true },
      { when: [], says: "The first deck", gold, card: false },
    ],
  },
  enemies: [diver],
  people: [{ id: HOSE_MAN, name: "The Man on the Hose" }],
  leads: [
    {
      def: { id: leadId("a2_47_air"), act: 2, kind: "pool", title: "Air", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: AIR }, reads: [] },
      says: "The mayor's divers are after a trunk under Pier Six. I can lend you a suit, but not much air.",
      by: "bust/stevedore",
      story: { channel: "door", circles: ["docks", "river"] },
    },
  ],
  spot: { district: "narrows", spot: [0.37, 0.73] },
  story: {
    speaker: "bust/stevedore", knows: ["docks", "river"],
    cracked: [],
    hands: {},
  },
};
