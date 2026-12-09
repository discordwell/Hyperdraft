// X4 check: a rough first cut of delve's probe pack (synthesis section 3's starter, the Fell's foes at draft numbers,
// five Fell fights), written as T4 would, with the engine unchanged. Not delve's content: a probe of the contract.

import type { ActionCardDef, CaseDef, Content, Economy, EnemyDef, Game, LeadDef, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, CLASSIC_STATUSES, actionId, cardId, caseId, enemyId, indexById, leadId, stepKey } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { course } from "../mechanics/course.ts";
import { noise } from "../mechanics/noise.ts";

const id = (s: string): string => `delve_${s}`;

// A card's width is its face's cost; its effect is fired by the course, so the face carries no operation.
function card(key: string, name: string, width: number, type: "attack" | "skill"): ActionCardDef {
  const face = { cost: width, keywords: [], effect: [] };
  return { id: cardId(id(key)), name, rarity: "starter", archetype: "starter", type, symbols: [], base: face, upgraded: face };
}

const CARDS = [
  card("pick", "Pick", 1, "attack"),
  card("mattock", "Mattock", 2, "attack"),
  card("chisel", "Chisel", 1, "attack"),
  card("brace", "Brace", 1, "skill"),
  card("swing", "Swing Through", 1, "skill"),
  card("grain", "Read the Grain", 1, "skill"),
  card("muffle", "Muffle", 1, "skill"),
  card("wall", "Drystone Wall", 1, "skill"),
  card("lamp", "Lampstone", 1, "skill"),
  card("hone", "Hone", 1, "skill"),
  card("temper", "Temper", 1, "skill"),
  { type: "junk" as const, id: cardId(id("junk")), name: "Rubble", rarity: "special" as const, leaves: "never" as const },
];

type Act = EnemyDef["pattern"]["actions"][number];
const hit = (name: string, amount: number, flags?: readonly string[], times = 1): Act => ({
  id: actionId(name.toLowerCase().replace(/ /g, "-")),
  name,
  effect: [flags === undefined ? { op: "attack", amount, times } : { op: "attack", amount, times, flags }],
  how: "fist",
});
function foe(key: string, name: string, hp: number, role: EnemyDef["role"], actions: [Act, ...Act[]]): EnemyDef {
  const order = actions.map((a) => a.id) as [Act["id"], ...Act["id"][]];
  return { id: enemyId(id(key)), name, acts: [1], role, hp, pattern: { actions, opener: [], then: { kind: "cycle", order }, swaps: [] }, triggers: [] };
}

export const FOES = {
  stone: enemyId(id("stone")),
  wolf: enemyId(id("wolf")),
  crow: enemyId(id("crow")),
  barrow: enemyId(id("barrow")),
  tor: enemyId(id("tor")),
};

const ENEMIES = [
  foe("stone", "Risen Stone", 30, "regular", [hit("Grind", 6), hit("Crush", 8, ["batter"])]),
  foe("wolf", "Wolf", 16, "regular", [hit("Bite", 5), hit("Leap", 4, ["reach"])]),
  foe("crow", "Rime Crow", 12, "regular", [hit("Peck", 4, ["rime"]), hit("Rake", 3)]),
  foe("barrow", "Barrow Wight", 12, "regular", [hit("Claw", 5)]),
  foe("tor", "The Great Tor", 90, "boss", [hit("Slam", 10, ["batter"]), hit("Grind", 7), hit("Hail", 3, undefined, 3)]),
];

/**
 * A fight won by clearing the room (the course has no second way). A case must have a step (X4's recipe, step 6), so
 * its one step never fills: no card carries a symbol.
 */
function fight(key: string, name: string, tier: CaseDef["tier"], enemies: readonly string[]): CaseDef {
  return {
    id: caseId(id(key)), name, act: 1, tier, street: false,
    place: { plate: `bg/case/${id(key)}`, mirror: false, ways: [] },
    opening: null, people: [], enemies: enemies.map((e) => ({ enemy: enemyId(id(e)), cast: null, ownStep: null })), waves: [],
    scene: { name: "The Fell", pattern: null },
    beats: [{ steps: [{ key: stepKey("clear"), name: "Clear the room", goals: [{ goal: "symbols", accepts: ["boot"], count: 99 }], onFill: [], startProgress: [], at: 0.2, pose: "boot" }] }],
    optional: null, rival: null, onClose: [], followUps: [],
  };
}

export const CASES = [
  fight("stone", "The Risen Stone", "normal", ["stone"]),
  fight("pack", "The Pack", "normal", ["wolf", "wolf"]),
  fight("crow", "Stone and Crow", "normal", ["stone", "crow"]),
  fight("elite", "The Barrow Mouth", "elite", ["stone", "wolf"]),
  fight("tor", "The Great Tor", "boss", ["tor"]),
];

const lead = (key: string, kind: LeadDef["kind"], target: string): LeadDef => ({
  id: leadId(id(key)), act: 1, kind, title: key, text: key, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(id(target)) }, reads: [],
});
const LEADS = [lead("midpoint", "midpoint", "crow"), lead("elite", "elite", "elite"), lead("street", "street", "pack")];

const economy: Economy = {
  maxHp: 60, startGold: 99, energy: 0, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
  healAfterCase: { regular: 6, hard: 3 }, bossHealMissing: { regular: 0, hard: 0 }, restHeal: 3000,
  gold: { normal: 15, elite: 30, boss: 100 }, cardPrice: { common: 50, uncommon: 75, rare: 150 }, relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 }, fence: { cards: 3, relics: 0, halfPrice: 0 },
  offerOdds: { normal: { common: 6000, uncommon: 4000, rare: 0 }, elite: { common: 5000, uncommon: 5000, rare: 0 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 0, 0], offerSize: 3, eliteRelicOffer: 0,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 2,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

const tuning: Tuning = {
  spendLimit: 2, draw: 5, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10,
  missByDrunk: Array.from({ length: 11 }, () => 0), deadByDrunk: Array.from({ length: 11 }, () => 0),
  margin: null, substitution: null, pairs: false, waveOffset: 0,
  // slate (instance tier 0) to roots-metal (3): the course reads material = tier + 1.
  topTier: 3,
};

export const STARTER = ["pick", "pick", "mattock", "chisel", "swing", "grain", "brace", "brace", "wall", "lamp"];

const content: Content = {
  name: "delve-x4-check",
  economy,
  tuning,
  cards: indexById(CARDS),
  relics: {},
  enemies: indexById(ENEMIES),
  cases: indexById(CASES),
  people: {},
  leads: indexById(LEADS),
  flags: {},
  acts: [{ act: 1, name: "The Fell", coldOpens: [caseId(id("stone"))], boss: { variants: [], fallback: caseId(id("tor")) }, midpoint: leadId(id("midpoint")), elites: [leadId(id("elite"))], pool: [], street: [leadId(id("street"))] }],
  starterDeck: STARTER.map((k) => cardId(id(k))),
  hardJunk: cardId(id("junk")),
};

const statuses: StatusTable = CLASSIC_STATUSES;
const words: Words = CHASSIS_WORDS;

/** The game, as the manifest's `pack.export` names it: the chassis's goals and ops, and the two modules (recipe step 4). */
export const game: Game = { content, rules: { ...rules, mechanics: { defining: course, risk: noise } }, statuses, words };
