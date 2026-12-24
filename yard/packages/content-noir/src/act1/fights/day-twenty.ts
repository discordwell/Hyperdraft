// Day Twenty (fights.md 18): a man has sat on a flagpole for twenty days on a bet, and every swing you take shakes the
// pole. A case for a deck that need not hit: what it pays is what is left of the bet.

import type { Amount, Condition } from "@yard/core";
import { caseId, enemyId, leadId, personId } from "@yard/core";
import { action, also, attack, cycle, says, step, symbols, together } from "../../dsl.ts";
import { SPARROW_QUINN } from "../../favors.ts";
import { GOON } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const SAWYER = enemyId("sawyer");
const QUINN = personId("sparrow_quinn");
const CASE = caseId("day_twenty");

/** At so much Sway he comes down; each takes so much off the bet; up to so much, he owes you one. */
const FALLS = 10, EACH = 4, BET = 40, KIND = 3;
const sway = { count: "mech", id: "case", of: "Sway" } as const;
const left: Amount = { base: BET, per: -EACH, of: sway };
const still: Condition = { cond: "compare", of: sway, atMost: KIND };

const saws = action("sawing", "Sawing", [{ op: "mech", id: "case", ev: "sway", n: 1 }]);
const swings = action("nothing_to_saw_with", "Nothing to Saw With", [attack(5)], "fist");

export const dayTwenty: Fight = {
  enemies: [{
    id: SAWYER, name: "Sawyer", acts: [1], role: "minion", hp: 20, triggers: [],
    pattern: also(cycle([], [saws]), swings),
  }],
  people: [{ id: QUINN, name: "Sparrow Quinn" }],
  case: {
    id: CASE, name: "Day Twenty", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`Each Attack you play is 1 Sway, and so is each man on the saw. At ${FALLS} he comes down, and nobody pays.`, "Each Attack you play: 1 Sway", {
      rule: { id: "sway", falls: FALLS, each: 1, kind: KIND },
    }),
    place: { plate: "bg/case/day_twenty", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: SAWYER }, says: "Hold still up there, Mr. Quinn. Nearly through." },
    people: [{ who: QUINN, at: { x: 0.525, lift: 0.31 } }],
    enemies: [slot(SAWYER), slot(SAWYER), { enemy: GOON, cast: { cast: "fixed", name: "Lefty" }, ownStep: null }],
    waves: [],
    scene: { name: "Lindauer's Roof", pattern: null },
    beats: [
      together(
        step("take_the_saw", "Take the saw", [symbols(3, "boot", "key")], { at: 0.42, pose: "boot", onFill: [{ op: "swapAction", actor: { actor: "enemy", enemy: SAWYER }, from: saws.id, to: swings.id }] }),
        step("the_man_holding_the_bet", "The man holding the bet", [symbols(4, "lips", "book")], { at: 0.25, pose: "lips" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: [still], says: `${KIND} Sway or less`, gold: { min: BET - KIND * EACH, max: BET }, counts: left, card: false, owes: SPARROW_QUINN },
      { when: [], says: "More than that", gold: { min: EACH, max: BET - (KIND + 1) * EACH }, counts: left, card: false },
    ],
  },
  lead: {
    id: leadId("a1_day_twenty"), act: 1, kind: "pool", title: "Day Twenty",
    lifespan: 3, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Sparrow Quinn's been up the flagpole at Lindauer's twenty days, on a bet. The man who'd have to pay just sent two fellows up with a saw.", by: "bust/vendor", pin: "bust/vendor" },
  where: { district: "lantern_row", spot: [0.5, 0.4] },
  close: {
    speaker: "bust/vendor", knows: ["lantern", "street", "press"],
    cracked: ["Day twenty-one! I've got him on the front page. He says a gray car stops on Cable Street every night at two."],
    passed: ["Three men off that roof, and he never looked down. Day twenty-one!"],
    unpaid: ["He came down through the awning. Not a scratch on him, and not a dime."],
    hands: {},
  },
  comes: { channel: "paper", circles: ["street", "press", "lantern"] },
};
