// Air (docs/yard/four-dollars/fights.md, 47; room-turns.md, sheet 5): a dive under Pier Six on one tank. Ten energy for the
// whole case, none of it comes back, and you may come up from any deck with what you have. How deep you will go you say on
// the lead, before the first card: to the trunk, or one deck further, where every turn takes air.

import type { CaseDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { action, attack, cycle, gainBlock, inOrder, says, step, symbols, wave } from "../../dsl.ts";
import { BLACK_GLASS_SLAB } from "../../exhibits.ts";
import type { Fight } from "../fight.ts";

const AIR = caseId("air");
const AIR_TO_THE_STRONGROOM = caseId("air_to_the_strongroom");
const PIER_DIVER = enemyId("pier_diver");
/** He minds the hose from a rowboat, and talks down it. */
const HOSE_MAN = personId("man_on_the_hose");
const FIRST_DECK = "the_first_deck";
const HOLD = "the_hold";
const TRUNK = "what_the_divers_came_for";
const STRONGROOM = "the_strongroom";

/** The tank: energy for the whole dive. */
const TANK = 10;
/** A dive takes six turns. From this one on the turn itself takes air, 1 more each time. */
const THINS = 8;
/** What every turn takes below the trunk. */
const BELOW = 3;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const got = (key: string) => [{ cond: "stepDone" as const, step: stepKey(key) }];
const gold = { min: 14, max: 20 };
const deepGold = { min: 35, max: 45 };
const slab = [{ grant: "exhibit" as const, flag: BLACK_GLASS_SLAB }];
/**
 * Two relics, not the sheet's one (counted 2026-12-25): whoever got there paid what a hard case takes, and for one relic the
 * trunk was always the better bet. Both are commons, which ask nothing of him: they are handed over, and he can't leave one.
 */
const strongroom = [{ grant: "relic" as const, tier: "common" as const }, ...slab];

const diver: EnemyDef = {
  id: PIER_DIVER, name: "Diver", acts: [2], role: "bruiser", hp: 42, triggers: [],
  pattern: cycle([], [action("the_knife", "The Knife", [attack(8)], "knife"), action("lead_boots", "Lead Boots", [attack(5), gainBlock(8)], "fist")]),
};

/** Both dives: the same wreck, the same divers and the same tank. `deep`: on past the trunk, and what is short of the strongroom pays no relic. */
const dive = (deep: boolean): CaseDef => ({
  id: deep ? AIR_TO_THE_STRONGROOM : AIR, name: deep ? "Air to the Strongroom" : "Air", act: 2, tier: "normal", street: false,
  mech: says(
    deep
      ? [`You have ${TANK} energy for the whole dive, and below the trunk every turn takes ${BELOW} of it.`, "Short of the strongroom there's no relic. Going up takes a turn."]
      : [`You have ${TANK} energy for the whole dive, and it doesn't refill.`, `From turn ${THINS}, every turn takes some too. Going up takes a turn.`],
    `${TANK} energy for the whole dive`, { pic: "diving_dress" },
    { rule: { id: "tank", energy: TANK, up: FIRST_DECK, thins: THINS, ...(deep ? { below: { step: TRUNK, takes: BELOW } } : {}) } },
  ),
  place: { plate: "bg/case/air", mirror: false, ways: [] },
  opening: null,
  people: [],
  enemies: [slot(PIER_DIVER)],
  waves: [wave([slot(PIER_DIVER)], 3), wave([slot(PIER_DIVER)], 5)],
  scene: { name: "Under Pier Six", pattern: null },
  beats: inOrder(
    step(FIRST_DECK, "The first deck", [symbols(2, "boot", "lens", "lips", "key", "book")], { at: 0.24, pose: "look", subject: { thing: "the wheelhouse", at: 0.42 } }),
    step(HOLD, "The hold", [symbols(4, "key", "boot")], { at: 0.34, pose: "key", subject: { thing: "the hatch", at: 0.46 } }),
    step(TRUNK, "What the divers came for", [symbols(3, "lens", "key")], { at: 0.36, pose: "lens", subject: { thing: "the hatch", at: 0.46 } }),
    ...(deep ? [step(STRONGROOM, "The strongroom", [symbols(6, "key", "boot")], { at: 0.34, pose: "key", subject: { thing: "the hatch", at: 0.46 } })] : []),
  ),
  // Open once the first deck is done (mechanics case/rooms/act2/tank.ts).
  optional: { key: stepKey("blow_the_tanks"), name: "Blow the tanks", goal: symbols(1, "boot", "lens", "lips", "key", "book"), reward: [{ op: "mech", id: "case", ev: "goes_up", n: 1 }], does: "you go up with what you have", asked: true },
  rival: null, onClose: [], followUps: [],
  // Beating the divers gets you nothing: what they came for is still down there.
  shut: true,
  pays: [
    deep ? { when: got(STRONGROOM), says: "The strongroom", gold: deepGold, card: true, relic: true, gives: strongroom } : { when: got(TRUNK), says: "What the divers came for", gold, card: true, relic: true, gives: slab },
    ...(deep ? [{ when: got(TRUNK), says: "What the divers came for", gold, card: true, gives: slab }] : []),
    { when: got(HOLD), says: "The hold", gold, card: true },
    { when: [], says: "The first deck", gold, card: false },
  ],
});

const spot: Fight["spot"] = { district: "narrows", spot: [0.37, 0.73] };
const story: Fight["story"] = { speaker: "bust/stevedore", knows: ["docks", "river"], cracked: [], hands: {} };

export const air: Fight = {
  kase: dive(false),
  enemies: [diver],
  people: [{ id: HOSE_MAN, name: "The Man on the Hose" }],
  leads: [
    {
      def: {
        id: leadId("a2_47_air"), act: 2, kind: "pool", title: "Air", lifespan: 4, cold: { cold: "vanish" }, reads: [],
        target: { kind: "split", routes: [{ name: "To the trunk", case: AIR }, { name: "To the strongroom", case: AIR_TO_THE_STRONGROOM }] },
      },
      says: "The mayor's divers are after a trunk under Pier Six. I can lend you a suit, but not much air.",
      by: "bust/stevedore",
      story: { channel: "door", circles: ["docks", "river"] },
    },
  ],
  spot, story,
};

/** The other route of the same lead. */
export const airToTheStrongroom: Fight = { kase: dive(true), leads: [], spot, story };
