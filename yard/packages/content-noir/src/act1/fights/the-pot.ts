// The Pot (fights.md 19): a dice game behind the fish market. The whole pot lies there as you come in, you can leave with it
// whenever you like, and every blow that hurts you takes some of it.

import { caseId, enemyId, leadId } from "@yard/core";
import { action, attack, cycle, says, step, symbols, together } from "../../dsl.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const NICKELS = enemyId("nickels");
const BUTCHER = enemyId("the_butcher");
const CASE = caseId("the_pot");

const OPENS = 40, TAKES = 10;

const swing = (id: string, name: string, hit: number, how: "fist" | "club") => cycle([], [action(id, name, [attack(hit)], how)]);

export const thePot: Fight = {
  enemies: [
    { id: NICKELS, name: "Nickels", named: true, acts: [1], role: "minion", hp: 22, triggers: [], pattern: swing("wants_it_back", "Wants It Back", 5, "fist") },
    { id: BUTCHER, name: "The Butcher", named: true, acts: [1], role: "bruiser", hp: 30, triggers: [], pattern: swing("the_cleavers_flat", "The Flat of the Cleaver", 7, "club") },
  ],
  case: {
    id: CASE, name: "The Pot", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`There's $${OPENS} in the pot. Every blow that hurts you knocks $${TAKES} out of it.`, `A blow that hurts takes $${TAKES}`, { pic: "coin" }, {
      rule: { id: "the_pot", opens: OPENS, takes: TAKES },
    }),
    place: { plate: "bg/case/the_pot", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(NICKELS), slot(BUTCHER)],
    waves: [],
    scene: { name: "Behind the Fish Market", pattern: null },
    beats: [together(step("take_the_pot", "Take the pot and go", [symbols(6, "boot", "key")], { at: 0.4, pose: "boot", subject: { thing: "the pot, on the cobbles", at: 0.5 } }))],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "What's in the pot", gold: { min: 0, max: OPENS }, counts: { base: 0, per: 1, of: { count: "mech", id: "case", of: "gold in the pot" } }, card: false }],
  },
  lead: {
    id: leadId("a1_the_pot"), act: 1, kind: "pool", title: "The Pot",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "There's a dice game behind the fish market. You can walk out with the pot any time.", by: "bust/stevedore" },
  where: { district: "narrows", spot: [0.41, 0.85] },
  close: {
    speaker: "bust/stevedore", knows: ["docks", "street"],
    cracked: [],
    hands: {},
  },
  comes: { channel: "chalk", circles: ["docks", "street"] },
};
