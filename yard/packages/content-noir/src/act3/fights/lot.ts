// Lot Thirty-One (docs/yard/four-dollars/fights.md, 52), a midpoint beside the Reading Room: the Trust is selling its
// books, Dot's page is in the sale, and what your cards cost is the money. Two people want her as well, and bid first.

import type { ActionDef, EnemyDef, Op, SymbolsGoal } from "@yard/core";
import { SYMBOLS, caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { DROWNED_MEN } from "../../act2/flags.ts";
import { DOT } from "../../act2/people.ts";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, cycle, says, step, summon, symbols, together } from "../../dsl.ts";
import { CAPTAIN_TOOMEY, owes } from "../../favors.ts";
import { GETS_UP, USHER } from "../enemies.ts";

export const LOT_THIRTY_ONE = caseId("lot_thirty_one");
const VAN_ALST = enemyId("mrs_van_alst");
const THORNE = enemyId("mr_thorne");
const PRYCE = personId("mr_pryce");
const LOT = stepKey("lot_thirty_one");

/** What 1 more on the lot is in money. */
const PRICE = 15;
/** How often the two of them go higher, together. */
const BIDS = 3;
/** Whom Doc told you about (act2/callers.ts) is on the roll, as in the Reading Room: whichever of the two an act has, his answer is worth the same. */
const MEN_KNOWN = 2;

const any = (n: number): SymbolsGoal => symbols(n, ...(SYMBOLS as readonly [(typeof SYMBOLS)[number], ...(typeof SYMBOLS)[number][]]));
const up1: Op = { op: "rewriteStep", step: { step: "key", key: LOT }, to: { grow: 1 } };

const raises = action("raises_you", "Raises You", [up1]);
const glasses = action("raps_your_knuckles", "Raps Your Knuckles", [attack(14)], "club");
const paddle = action("brings_the_paddle_down", "Brings the Paddle Down", [attack(14)], "club");

/** One who bids against you, and swings between bids; once the hammer falls there is nothing left to bid on. */
function bidder(id: EnemyDef["id"], name: string, order: (bids: ActionDef, swings: ActionDef) => readonly [ActionDef, ActionDef], swings: ActionDef): EnemyDef {
  return { id, name, named: true, acts: [3], role: "hitter", hp: 90, getsUp: GETS_UP, triggers: [], pattern: cycle([], order(raises, swings), [{ when: { swap: "stepFilled", step: LOT }, from: raises, to: swings }]) };
}

const open = action("the_doors_are_open", "The Doors Are Open", []);

export const lotThirtyOne: Fight = {
  kase: {
    id: LOT_THIRTY_ONE, name: "Lot Thirty-One", act: 3, tier: "normal", street: false,
    // With both of them on the floor she is still for sale.
    shut: true,
    mech: says(`A card you spend pays what it costs, and $${PRICE} pays 1. They go 1 higher, ${BIDS} times between them.`, "A card pays what it costs", { pic: "gavel" }, { gold: { price: PRICE, steps: [LOT] }, rule: { id: "lot", lot: LOT, bid: raises.id, bids: BIDS, instead: { [VAN_ALST]: glasses.id, [THORNE]: paddle.id } } }),
    place: { plate: "bg/case/lot_thirty_one", mirror: false, ways: [] },
    opening: null,
    people: [{ who: DOT, at: 0.08 }, { who: PRYCE, at: { x: 0.93, lift: 0.08 } }],
    enemies: [slot(VAN_ALST), slot(THORNE)],
    waves: [],
    // Once it is sold they shut the doors on you.
    scene: { name: "The Doors", pattern: cycle([], [open], [{ when: { swap: "stepFilled", step: LOT }, from: open, to: action("close_the_doors", "Close the Doors", [summon(USHER, 1, 2)]) }]), at: { x: 0.94, lift: 0.3 } },
    beats: [
      together(step(LOT, "Lot thirty-one", [any(3)], { at: 0.34, pose: "lips", subject: { person: PRYCE } })),
      together(
        step("the_first_page_of_the_roll", "The first page of the roll", [symbols(3, "book", "lens")], { at: 0.22, pose: "book", faces: "left", subject: { person: DOT }, startProgress: [{ flag: DROWNED_MEN, amount: MEN_KNOWN }] }),
        step("out_with_the_books", "Out with the books", [symbols(3, "boot", "key")], { at: 0.3, out: 0.92, pose: "boot" }),
      ),
    ],
    optional: { key: stepKey("lot_twelve"), name: "Lot twelve, Toomey's boat", goal: any(3), reward: [owes(CAPTAIN_TOOMEY)] },
    rival: null, onClose: [], followUps: [],
    // The same beat as the Reading Room's: the Trust's books go in the kit.
    find: { kind: "book", name: "The Trust's books", picture: "piece/page_one" },
  },
  enemies: [
    bidder(VAN_ALST, "Mrs. Van Alst", (bids, swings) => [bids, swings], glasses),
    bidder(THORNE, "Mr. Thorne", (bids, swings) => [swings, bids], paddle),
  ],
  people: [{ id: PRYCE, name: "Mr. Pryce" }],
  leads: [
    {
      def: { id: leadId("a3_52_lot_thirty_one"), act: 3, kind: "midpoint", title: "Lot Thirty-One", lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: LOT_THIRTY_ONE }, reads: [DROWNED_MEN] },
      says: "The Trust's selling its books tonight, before the judge can read them. I'm lot thirty-one.",
      by: "bust/dot",
      story: { channel: "door" },
    },
  ],
  spot: { district: "crown_hill", spot: [0.74, 0.12] },
  story: {
    speaker: "bust/dot", knows: [],
    picture: { cracked: "close/reading_room" },
    cracked: ["That's your name next to mine, mister. You'll tell the judge about that."],
    hands: {},
  },
};
