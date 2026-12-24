// Mrs. Abernathy Goes In (fights.md 20): a lady of sixty with a hatchet goes for whoever is holding the drink. The
// doorman keeps handing it to you, and any card you give a man puts it in his hand.

import type { Condition } from "@yard/core";
import { caseId, enemyId, leadId, trial } from "@yard/core";
import { action, attack, defeat, says, step, stoppedBy, symbols, together } from "../../dsl.ts";
import { MRS_ABERNATHY } from "../../favors.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const SHE = enemyId("mrs_abernathy");
const DOORMAN = enemyId("the_doorman");
const REGAN = enemyId("stumpy_regan");
const CASE = caseId("mrs_abernathy_goes_in");

const HATCHET = 14, SWINGS = 8;
const takesIt = { symbol: "wild", does: { name: "Give him the glass", says: `Her hatchet goes to him: ${HATCHET}.` } } as const;

const atYou = action("her_hatchet", "Her Hatchet", [attack(HATCHET)], "hatchet");
const atHim = action("her_hatchet_for_him", "Her Hatchet", [{ op: "mech", id: "case", ev: "hatchet", n: HATCHET }]);
const fills = stoppedBy(takesIt, action("fills_the_glass", "Fills the Glass", []));
/** The glass in his hand keeps Regan from nothing. */
const takesItAndSwings = { ...takesIt, does: { ...takesIt.does, says: `${takesIt.does.says} He swings all the same.`, acts: true } } as const;
const swings = stoppedBy(takesItAndSwings, action("swings_wide", "Swings Wide", [attack(SWINGS)], "fist"));
/** What each does with the glass in his own hand. */
const stares = action("stares_at_the_glass", "Stares at the Glass", []);
const swingsStill = action("swings_wide_glass_and_all", "Swings Wide", [attack(SWINGS)], "fist");

/** You never laid a hand on her. */
const never: Condition = { cond: "compare", of: { count: "mech", id: "case", of: "Your hits on Mrs. Abernathy" }, atMost: 0 };
const TILL = { min: 14, max: 20 };

export const mrsAbernathy: Fight = {
  enemies: [
    {
      id: SHE, name: "Mrs. Abernathy", named: true, acts: [1], role: "bruiser", hp: 45, triggers: [],
      traits: [{ id: "the_temperance_league", name: "The Temperance League", says: "Never hit her, and she owes you one. Hit her, and she comes at you whoever has the glass. With both men down, she goes home." }],
      // Whom she goes for is the room's to say (mechanics case/rooms/act1/glass.ts).
      pattern: { actions: [atYou, atHim], opener: [], then: { kind: "cycle", order: [atYou.id] }, swaps: [], ruled: true },
    },
    {
      id: DOORMAN, name: "The Doorman", named: true, acts: [1], role: "bruiser", hp: 34, triggers: [],
      traits: [{ id: "hands_you_the_glass", name: "House Rules", says: "He puts the glass back in your hand as each of your turns starts." }],
      pattern: { actions: [fills, stares], opener: [], then: { kind: "cycle", order: [fills.id] }, swaps: [] },
    },
    { id: REGAN, name: "Stumpy Regan", named: true, acts: [1], role: "minion", hp: 26, triggers: [], pattern: { actions: [swings, swingsStill], opener: [], then: { kind: "cycle", order: [swings.id] }, swaps: [] } },
  ],
  case: {
    id: CASE, name: "Mrs. Abernathy Goes In", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(trial("glass") ? `Her hatchet falls for each step you fill, or once as they act: ${HATCHET}, on whoever holds the glass. Give a man any card, and it's his.` : `The hatchet: ${HATCHET}, to whoever holds the glass. Give a man any card, and it's his.`, "You hold the glass", { pic: "hatchet", n: HATCHET }, {
      rule: { id: "the_glass", she: SHE, fills: DOORMAN, you: atYou.id, him: atHim.id, holding: { [DOORMAN]: stares.id, [REGAN]: swingsStill.id } },
    }),
    place: { plate: "bg/case/mrs_abernathy_goes_in", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(REGAN), slot(DOORMAN), slot(SHE)],
    waves: [],
    scene: { name: "The Back Bar", pattern: null },
    beats: [
      together(
        step("past_the_doorman", "Past the doorman", [defeat(DOORMAN)], { at: 0.4 }),
        step("the_ledger_behind_the_bar", "The ledger behind the bar", [symbols(3, "book", "lens")], { at: 0.2, pose: "book", subject: { thing: "the bar", at: 0.28 } }),
      ),
      together(step("the_count_room", "The count room", [symbols(3, "key", "boot")], { at: 0.4, pose: "key" })),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: [never], says: "You never hit her", gold: TILL, card: true, owes: MRS_ABERNATHY },
      { when: [], says: "You hit her", gold: TILL, card: true },
    ],
  },
  lead: {
    id: leadId("a1_mrs_abernathy_goes_in"), act: 1, kind: "pool", title: "Mrs. Abernathy Goes In",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "The Ragman keeps a book behind the Anchor's bar. While Mrs. Abernathy swings her hatchet, nobody will look at you.", by: "bust/neighbor" },
  where: { district: "narrows", spot: [0.08, 0.81] },
  close: {
    speaker: "bust/neighbor", knows: ["docks", "street"],
    cracked: [],
    hands: {},
  },
  comes: { channel: "paper", circles: ["street", "docks"] },
};
