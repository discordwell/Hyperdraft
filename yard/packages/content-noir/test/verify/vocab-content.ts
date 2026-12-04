// The content the vocabulary tests use: small cards, relics, enemies and cases
// that each isolate one addition of bible part 4 section 10. vocab.test.ts
// plays them one by one; sim/test/vocab-tier0.test.ts plays them at random
// under every Tier 0 check.

import type { Amount, CardDef, Count, EnemyDef, Op, Passives, RelicDef, StaticMod, Trigger } from "@yard/core";
import { actionId, enemyId, flagId, relicId, stepKey } from "@yard/core";
import { ADVANCER, attackCard, BITER, caseOf, DUMMY, gameWith, POST, skill, sym, symbolsGoal } from "./helpers.ts";

// ---------------------------------------------------------------------------
// Content

export const ALL = ["boot", "lens", "lips", "key", "book"] as const;
export const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const oneOf = (key: string, s: (typeof ALL)[number]) => ({ key, goals: [symbolsGoal(1, s)] as never });
export const count = (of: Count, per = 1, base = 0): Amount => ({ base, per, of });
const when = (of: Count, n: number, most = false) => (most ? { cond: "compare" as const, of, atMost: n } : { cond: "compare" as const, of, atLeast: n });
const chosen = { sel: "chosen" } as const;
export const V_FLAG = flagId("v_flag");

function relic(id: string, triggers: Trigger[], statics: StaticMod[] = []): RelicDef {
  return { id: relicId(id), name: id, rarity: "common", passives: { triggers, statics } };
}
export const on = (hook: string, effect: Op[], extra: object = {}): Trigger => ({ on: hook, when: null, effect, ...extra }) as Trigger;
const statics = (id: string, ...mods: StaticMod[]) => relic(id, [], mods);

function habit(id: string, passives: Passives): CardDef {
  const face = { cost: 0, keywords: [], effect: [], passives };
  return { id: id as never, name: id, rarity: "common", archetype: "neutral", type: "habit", symbols: ["book"], base: face, upgraded: face };
}
function spender(id: string, symbols: (typeof ALL)[number][], spent: Op[]): CardDef {
  const face = { cost: 0, keywords: [], effect: [], spent };
  return { id: id as never, name: id, rarity: "common", archetype: "neutral", type: "skill", symbols: symbols as never, base: face, upgraded: face };
}
function pattern(name: string, effect: Op[]) {
  const a = { id: actionId("act"), name, effect };
  return { actions: [a] as [typeof a], opener: [], then: { kind: "cycle" as const, order: [a.id] as [typeof a.id] }, swaps: [] };
}
function enemy(id: string, hp: number, name: string, effect: Op[], triggers: Trigger[] = []): EnemyDef {
  return { id: enemyId(id), name, acts: [1], role: "test", hp, pattern: pattern(name, effect), triggers };
}

export const GRABBER = enemyId("x_grabber");
const WATCHER = enemyId("x_watcher");
const FRAIL = enemyId("x_frail");
const WHISTLER = enemyId("x_whistler");
const FAN = enemyId("x_fan");
const FORECLOSER = enemyId("x_forecloser");
const enemies: EnemyDef[] = [
  enemy("x_grabber", 100, "Grab", [{ op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "player" } }]),
  enemy("x_watcher", 200, "Watch", [], [{ on: "anyStepFilled", when: null, effect: [{ op: "applyStatus", status: "exposed", stacks: 1, target: { sel: "player" } }] }]),
  enemy("x_frail", 3, "Wait", []),
  enemy("x_whistler", 50, "Whistle", [{ op: "summon", enemy: BITER, count: 1, upTo: null, cast: { cast: "fixed", name: "Leon Hatch" } }]),
  enemy("x_fan", 50, "Call", [{ op: "summon", enemy: BITER, count: 1, upTo: null, cast: { cast: "fromClosed", choices: [{ case: "x_one" as never, name: "June" }], fallback: "a yard man" } }]),
  enemy("x_forecloser", 80, "Foreclose", [{ op: "attack", amount: 4, times: count({ count: "enemiesNamed", enemy: DUMMY }) }]),
];

const cases = [
  caseOf("x_post", { enemies: [POST], steps: [big] }),
  caseOf("x_three", { enemies: [DUMMY, DUMMY, POST], steps: [big] }),
  caseOf("x_ab", { enemies: [POST], steps: [oneOf("a", "lips"), oneOf("b", "key"), big] }),
  caseOf("x_lipsbig", { enemies: [POST], steps: [oneOf("a", "lips"), big] }),
  // For the Floor: no step takes a boot, so spent boots are lost, not held for a later step (rule 28), and the Floor comes.
  caseOf("x_lipsfloor", { enemies: [POST], steps: [oneOf("a", "lips"), { key: "big", goals: [symbolsGoal(40, "lens", "key", "book")] as never }] }),
  caseOf("x_one", { enemies: [POST], steps: [oneOf("a", "lips")] }),
  caseOf("x_opt", {
    enemies: [POST],
    steps: [big],
    optional: { key: stepKey("o"), name: "o", goal: symbolsGoal(2, "book") as never, reward: [{ op: "setFlag", flag: V_FLAG }] },
  }),
  caseOf("x_rival", { enemies: [ADVANCER], steps: [big], rival: { name: "R", meter: 4, advancedBy: [ADVANCER], result: [] } }),
  caseOf("x_defeat", { enemies: [DUMMY, POST], steps: [{ key: "d", goals: [{ goal: "defeat", enemy: DUMMY }] as never }, big] }),
  caseOf("x_flee", { enemies: [DUMMY, POST], steps: [{ ...oneOf("a", "lips"), onFill: [{ op: "flee", target: { sel: "named", enemy: DUMMY } }] }, big] }),
  caseOf("x_watch", { enemies: [POST, WATCHER], steps: [oneOf("a", "lips"), big] }),
  caseOf("x_grab", { enemies: [GRABBER], steps: [big] }),
  caseOf("x_frail", { enemies: [FRAIL, POST], steps: [big] }),
  caseOf("x_biters", { enemies: [BITER, BITER], steps: [big], scene: { name: "Smoke", pattern: pattern("Smoke", [{ op: "damage", amount: 1, times: 1, target: { sel: "player" } }]) } }),
  caseOf("x_whistle", { enemies: [WHISTLER], steps: [big] }),
  caseOf("x_fan", { enemies: [FAN], steps: [big] }),
  caseOf("x_foreclose", { enemies: [FORECLOSER, DUMMY, DUMMY], steps: [big] }),
];

const cards: CardDef[] = [
  skill("x_eblock", [], [{ op: "block", amount: count({ count: "energy" }) }]),
  attackCard("x_combo", ["boot"], [{ op: "damage", amount: 4, times: count({ count: "playedThisTurn" }), target: chosen }]),
  skill("x_talk", ["key"], [{ op: "applyStatus", status: "shaken", stacks: 2, target: chosen }, { op: "block", amount: count({ count: "statusStacks", status: "shaken", target: chosen }, 2, 2) }]),
  skill("x_jaw", ["key"], [{ op: "block", amount: count({ count: "statusStacks", status: "grit", target: { sel: "player" } }, 2, 4) }]),
  skill("x_knuckle", ["boot"], [{ op: "gainGrit", n: 2 }]),
  skill("x_crowd", ["key"], [{ op: "block", amount: count({ count: "enemies" }, 3) }]),
  skill("x_jimmy", ["wild"], [{ op: "block", amount: count({ count: "pairedInHand" }, 2, 4) }]),
  skill("x_theory", [], [{ op: "block", amount: count({ count: "differentSymbols", in: "otherCards" }) }]),
  skill("x_elementary", [], [{ op: "block", amount: count({ count: "differentSymbols", in: "window" }) }]),
  skill("x_exh", ["book"], [], 0, ["exhaust"]),
  skill("x_burn", [], [{ op: "block", amount: count({ count: "exhausted" }) }]),
  skill("x_eyes", [], [{ op: "if", cond: when({ count: "windowSize" }, 2), then: [{ op: "gainEnergy", n: 1 }], else: [] }]),
  skill("x_first", [], [{ op: "if", cond: when({ count: "playedThisTurn" }, 0, true), then: [{ op: "block", amount: 5 }], else: [] }]),
  attackCard("x_throw", ["boot"], [{ op: "damage", amount: 12, times: 1, target: chosen }, { op: "if", cond: { cond: "targetDefeated" }, then: [{ op: "fill", n: 1 }], else: [] }]),
  attackCard("x_sweep", ["boot"], [{ op: "damage", amount: 5, times: count({ count: "enemies" }), target: { sel: "allEnemies" } }]),
  // An Attack that is a Drink, as Needle Beer (the bill, 2026-12-03: it misses before Hair of the Dog reads Reeling, rule 173).
  attackCard("x_beer", ["boot"], [{ op: "damage", amount: 5, times: 1, target: chosen }, { op: "gainEnergy", n: 1 }, { op: "drink", n: 1 }]),
  skill("x_fire", ["boot"], [{ op: "block", amount: 5 }, { op: "delay", effect: [{ op: "block", amount: 5 }] }]),
  skill("x_delaygrit", [], [{ op: "delay", effect: [{ op: "gainGrit", n: count({ count: "drunk" }) }] }]),
  skill("x_tip", ["lips"], [{ op: "topdeck", n: 2 }]),
  skill("x_poe", ["lens"], [{ op: "exhaustFromHand", n: 2 }, { op: "draw", n: 2 }]),
  skill("x_cold", ["book"], [{ op: "meter", n: 2 }]),
  skill("x_second", ["wild"], [{ op: "fill", n: 2, on: "optional" }]),
  skill("x_job", ["book"], [{ op: "giveBoth" }]),
  skill("x_job2", ["book"], [{ op: "giveBoth" }, { op: "giveBoth" }]),
  skill("x_freeze", ["lips"], [{ op: "changeIntent", target: { sel: "allEnemies" }, to: "hesitate" }]),
  skill("x_drink", ["lips"], [{ op: "gainEnergy", n: 1 }, { op: "drink", n: 1 }]),
  skill("x_scry2", ["lens"], [{ op: "scry", n: 2 }]),
  skill("x_bleed", ["lips"], [{ op: "applyStatus", status: "bleeding", stacks: 3, target: chosen }]),
  skill("x_exposed", ["lips"], [{ op: "applyStatus", status: "exposed", stacks: 1, target: chosen }]),
  skill("x_energy2", [], [{ op: "gainEnergy", n: 2 }]),
  skill("x_pocket", ["key"], [], 0, ["pocket"]),
  spender("x_spit", ["boot"], [{ op: "gainGrit", n: 1 }]),
  spender("x_set1", ["boot"], [{ op: "setDrunk", n: 1 }]),
  spender("x_set3", ["boot"], [{ op: "setDrunk", n: 3 }]),
  spender("x_spentfill", ["boot"], [{ op: "fill", n: 1 }]),
  spender("x_spenthand", ["boot"], [{ op: "block", amount: count({ count: "differentSymbols", in: "hand" }) }]),
  sym("x_boot", "boot"),
  sym("x_lens", "lens"),
  sym("x_lips", "lips"),
  sym("x_key", "key"),
  sym("x_book", "book"),
  sym("x_bootlens", "boot", "lens"),
  sym("x_lipskey", "lips", "key"),
  habit("x_badtemper", { triggers: [on("statusApplied", [{ op: "gainGrit", n: 1 }], { to: "player", by: "enemy" })], statics: [] }),
];

const relics: RelicDef[] = [
  relic("x_rainy", [on("turnEnd", [{ op: "block", amount: count({ count: "energy" }, 3) }])]),
  relic("x_partner", [{ on: "turnEnd", when: when({ count: "energy" }, 1), effect: [{ op: "fill", n: 1 }] }]),
  relic("x_filing", [on("cardSpent", [{ op: "block", amount: 2 }])]),
  relic("x_double", [{ on: "cardSpent", when: { cond: "paired" }, effect: [{ op: "fill", n: 1 }] }]),
  relic("x_spentgrit", [on("cardSpent", [{ op: "gainGrit", n: count({ count: "drunk" }) }])]),
  relic("x_reading", [on("hunch", [{ op: "block", amount: 4 }])]),
  relic("x_hunchfill", [on("hunch", [{ op: "fill", n: 1 }])]),
  relic("x_rabbit", [on("floor", [{ op: "block", amount: 5 }])]),
  relic("x_bartab", [on("drinkPlayed", [{ op: "gainGrit", n: count({ count: "playedThisTurn" }) }])]),
  relic("x_longway", [on("scried", [{ op: "draw", n: 1 }])]),
  relic("x_backalley", [on("enemyDefeated", [{ op: "gainEnergy", n: 1 }])]),
  relic("x_defeatgrit", [on("enemyDefeated", [{ op: "gainGrit", n: count({ count: "filledSteps" }, 1, 1) }])]),
  relic("x_slug", [on("playerStepFilled", [{ op: "block", amount: count({ count: "statusStacks", status: "exposed", target: { sel: "player" } }, 10) }], { optional: false })]),
  relic("x_optflag", [{ on: "playerStepFilled", optional: true, when: { cond: "flag", flag: V_FLAG, set: true }, effect: [{ op: "block", amount: 3 }] }]),
  relic("x_pawn", [on("caseClosed", [{ op: "reward", grant: { grant: "gold", amount: 10 } }])]),
  relic("x_switch", [on("statusApplied", [{ op: "damage", amount: 2, times: 1, target: { sel: "subject" } }], { to: "enemy", status: "bleeding" })]),
  relic("x_mouth", [on("statusApplied", [{ op: "block", amount: 3 }], { to: "player", by: "enemy" })]),
  relic("x_setdrunk2", [on("turnStart", [{ op: "setDrunk", n: 2 }])]),
  statics("x_mind", { mod: "hunchThreshold", n: 3 }),
  statics("x_lamp", { mod: "hunchThreshold", n: 6 }),
  statics("x_dice", { mod: "floorRule", minSpent: 1 }),
  statics("x_stamp", { mod: "floorRule", wilds: 2 }),
  statics("x_left", { mod: "endOfTurnKeep", which: "leftmost", to: "hand" }),
  statics("x_left2", { mod: "endOfTurnKeep", which: "leftmost", to: "hand" }),
  statics("x_right", { mod: "endOfTurnKeep", which: "rightmost", to: "drawTop" }),
  statics("x_pairedkeep", { mod: "endOfTurnKeep", which: "paired", to: "hand" }),
  statics("x_all", { mod: "endOfTurnKeep", which: "all", to: "hand" }),
  statics("x_offer4", { mod: "economy", field: "offerSize", delta: 1 }),
  statics("x_noheal", { mod: "economy", field: "healAfterCase", set: 0 }),
  statics("x_poster", { mod: "economy", field: "leadLifespan", delta: 1 }),
  statics("x_study", { mod: "economy", field: "studyUpgrades", delta: 1 }),
  statics("x_late", { mod: "economy", field: "offDutyPerAct", delta: -1 }),
  statics("x_typewriter", { mod: "spendLimitAlways", delta: 1, when: when({ count: "playedThisTurn" }, 1, true) }),
  statics("x_window", { mod: "spendFromWindow" }),
  statics("x_longcon", { mod: "enemyStatusesStay" }),
  statics("x_rosa", { mod: "blurredSpendWild" }),
  statics("x_liver", { mod: "blurPlayable", extraCost: 1 }),
  statics("x_thermos", { mod: "energyCarry", cap: 3 }),
  statics("x_glasses", { mod: "hideIntents" }),
];

export const vocabGame = gameWith({ cases, enemies, cards, relics });
