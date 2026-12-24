// The Pot (fights.md 19): a dice game behind the fish market. The bigger the pot, the harder they hit, and you can leave
// with it whenever you like. It takes two to roll: put one of them down and the pot stops growing.

import type { Amount } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, attack, cycle, says, step, symbols, together } from "../../dsl.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const NICKELS = enemyId("nickels");
const BUTCHER = enemyId("the_butcher");
const CASE = caseId("the_pot");

const OPENS = 10, GROWS_BY = 10, MOST = 100, HIS_DICE = 20;
const HIT = 4;
/** What the room rule keeps, by the words it is read by (mechanics case/rooms/act1/pot.ts). */
const pot = (of: "gold in the pot" | "10 in the pot", base = 0): Amount => ({ base, per: 1, of: { count: "mech", id: "case", of } });

const swing = (id: string, name: string, how: "fist" | "club") => cycle([], [action(id, name, [attack(pot("10 in the pot", HIT))], how)]);

export const thePot: Fight = {
  enemies: [
    { id: NICKELS, name: "Nickels", named: true, acts: [1], role: "minion", hp: 22, triggers: [], pattern: swing("wants_it_back", "Wants It Back", "fist") },
    { id: BUTCHER, name: "The Butcher", named: true, acts: [1], role: "bruiser", hp: 30, triggers: [], pattern: swing("the_cleavers_flat", "The Flat of the Cleaver", "club") },
  ],
  case: {
    id: CASE, name: "The Pot", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`The pot grows ${GROWS_BY} gold a turn while they both roll. Each of them hits for ${HIT}, and 1 more for every 10 in it.`, `The pot grows ${GROWS_BY} a turn`, {
      rule: { id: "the_pot", roll: [NICKELS, BUTCHER], opens: OPENS, grows: GROWS_BY, most: MOST },
    }),
    place: { plate: "bg/case/the_pot", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: NICKELS }, says: "Door's that way, pal. The money's this way." },
    people: [],
    enemies: [slot(NICKELS), slot(BUTCHER)],
    waves: [],
    scene: { name: "Behind the Fish Market", pattern: null },
    beats: [together(step("take_the_pot", "Take the pot and go", [symbols(6, "boot", "key")], { at: 0.4, pose: "boot", subject: { thing: "the pot, on the cobbles", at: 0.5 } }))],
    optional: { key: stepKey("switch_his_dice"), name: "Switch his dice", goal: symbols(3, "lens", "lips"), reward: [{ op: "mech", id: "case", ev: "pot", n: HIS_DICE }], does: `${HIS_DICE} more in the pot, at once` },
    rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "What's in the pot", gold: { min: OPENS, max: MOST }, counts: pot("gold in the pot"), card: false }],
  },
  lead: {
    id: leadId("a1_the_pot"), act: 1, kind: "pool", title: "The Pot",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "There's a dice game behind the fish market. You can walk out with the pot any time you like. I couldn't.", by: "bust/stevedore" },
  where: { district: "narrows", spot: [0.41, 0.85] },
  close: {
    speaker: "bust/stevedore", knows: ["docks", "street"],
    cracked: ["You just picked it up and walked? I've been playing there since March."],
    passed: ["You broke up the game. Now what am I supposed to do on a Tuesday?"],
    hands: {},
  },
  comes: { channel: "chalk", circles: ["docks", "street"] },
};
