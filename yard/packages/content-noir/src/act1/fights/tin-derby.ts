// The Tin Derby (fights.md 24): five tin horses at a stall in Lakeside Park, one for each symbol, and yours runs on what
// you spend. The first one home pays its odds, and Hanratty is cranking the favorite, which pays the least.

import type { CaseStepDef, StepKey, Sym } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, anyOf, cycle, says, step, symbols, wave } from "../../dsl.ts";
import { GOON, MUGGER } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const HANRATTY = enemyId("pick_hanratty");
const CASE = caseId("the_tin_derby");

/** The five, shortest first: how many lengths each has to run and what it pays. Which symbol each runs on is dealt (mechanics rooms/act1/horses.ts). */
const HORSES: readonly { readonly name: string; readonly lengths: number; readonly odds: number; readonly runs: Sym }[] = [
  { name: "The Favorite", lengths: 6, odds: 8, runs: "boot" },
  { name: "Aunt Clara", lengths: 7, odds: 20, runs: "key" },
  { name: "Second Mortgage", lengths: 8, odds: 30, runs: "lens" },
  { name: "Honest Mistake", lengths: 9, odds: 42, runs: "lips" },
  { name: "Gone Sunday", lengths: 10, odds: 60, runs: "book" },
];
const keyOf = (name: string): StepKey => stepKey(name.toLowerCase().replaceAll(" ", "_"));
const [favorite, ...field] = HORSES.map((h, i): CaseStepDef =>
  step(keyOf(h.name), h.name, [symbols(h.lengths, h.runs)], { at: 0.2 + i * 0.05, pose: "key", onFill: [{ op: "reward", grant: { grant: "gold", amount: h.odds } }] }),
);

export const tinDerby: Fight = {
  enemies: [{
    id: HANRATTY, name: "Pick Hanratty", named: true, acts: [1], role: "minion", hp: 30, triggers: [],
    pattern: cycle([], [action("cranks_the_favorite", "Cranks the Favorite", [{ op: "rewriteStep", step: { step: "key", key: favorite!.key }, to: { grow: -1 } }])]),
  }],
  case: {
    id: CASE, name: "The Tin Derby", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says("Every symbol you spend moves its horse one length. The first one home pays its odds.", "First one home pays", { rule: { id: "horses", symbolsDealt: true } }),
    place: { plate: "bg/case/the_tin_derby", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: HANRATTY }, says: "They're only tin, brother." },
    people: [],
    enemies: [slot(HANRATTY)],
    waves: [wave([slot(GOON)], 2), wave([slot(MUGGER)], 4)],
    scene: { name: "The Tin Derby", pattern: null },
    beats: [anyOf(favorite!, ...field)],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "The odds", gold: 0, card: true }],
  },
  lead: {
    id: leadId("a1_the_tin_derby"), act: 1, kind: "pool", title: "The Tin Derby",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Pick Hanratty saw what car your redhead got into. He won't say a word to a man who hasn't beat his horses.", by: "bust/vendor" },
  where: { district: "flats", spot: [0.24, 0.17] },
  close: {
    speaker: "bust/vendor", knows: ["street"],
    cracked: ["Nobody's been paid at that stall since spring. A gray car, he says, and she got in like she knew it."],
    passed: ["Well, that's one way to beat the horses. It was a gray car, he says, if you'd only asked him."],
    hands: {},
  },
  comes: { channel: "paper", circles: ["street"] },
};
