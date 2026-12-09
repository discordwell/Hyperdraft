// X4b check: the X4 check's probe pack for delve's first cut (synthesis section 3's starter, the Fell's foes at draft
// numbers, five Fell fights), brought onto the contract as X4b left it: each card's, case's and enemy's course and
// noise data on the definition (`mech`), a starter at slate (`starterTier`), no energy pool and no spend (so neither
// shows), and fights with no step (`beats: []`), won by clearing the room. Not delve's content: a probe of the contract.

import type { ActionCardDef, CaseDef, Content, Economy, EnemyDef, Game, Json, LeadDef, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, CLASSIC_STATUSES, actionId, cardId, caseId, enemyId, indexById, leadId } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import type { Kind } from "../mechanics/cards.ts";
import { course } from "../mechanics/course.ts";
import { noise } from "../mechanics/noise.ts";

export const PREFIX = "cut_";
const id = (s: string): string => `${PREFIX}${s}`;

// A card's width is its face's cost; its effect is fired by the course from its `mech.course` data, so the face
// carries no operation, and the course words it (`cardText`).
function card(key: string, name: string, width: number, type: "attack" | "skill", kind: Kind, digs = false): ActionCardDef {
  const face = { cost: width, keywords: [], effect: [] };
  return { id: cardId(id(key)), name, rarity: "starter", archetype: "starter", type, symbols: [], base: face, upgraded: face, mech: { course: { key, kind, digs } } };
}

const CARDS = [
  card("pick", "Pick", 1, "attack", "edge", true),
  card("mattock", "Mattock", 2, "attack", "edge", true),
  card("chisel", "Chisel", 1, "attack", "edge"),
  card("brace", "Brace", 1, "skill", "move"),
  card("swing", "Swing Through", 1, "skill", "move"),
  card("grain", "Read the Grain", 1, "skill", "move"),
  card("muffle", "Muffle", 1, "skill", "move"),
  card("wall", "Drystone Wall", 1, "skill", "stands"),
  card("lamp", "Lampstone", 1, "skill", "stands"),
  card("hone", "Hone", 1, "skill", "stands"),
  card("temper", "Temper", 1, "skill", "spike"),
  { type: "junk" as const, id: cardId(id("junk")), name: "Rubble", rarity: "special" as const, leaves: "never" as const },
];

type Act = EnemyDef["pattern"]["actions"][number];
const hit = (name: string, amount: number, flags?: readonly string[], times = 1): Act => ({
  id: actionId(name.toLowerCase().replace(/ /g, "-")),
  name,
  effect: [flags === undefined ? { op: "attack", amount, times } : { op: "attack", amount, times, flags }],
  how: "fist",
});
/** A foe's rime: its word to the course, with or without a hit (X4b's enemy `mech` operation). */
const rime = (name: string, n: number, amount = 0): Act => ({
  id: actionId(name.toLowerCase().replace(/ /g, "-")),
  name,
  effect: [...(amount > 0 ? [{ op: "attack" as const, amount, times: 1 }] : []), { op: "mech", id: "course", ev: "rime", n }],
  how: "fist",
});
function foe(key: string, name: string, hp: number, role: EnemyDef["role"], night: boolean, actions: [Act, ...Act[]]): EnemyDef {
  const order = actions.map((a) => a.id) as [Act["id"], ...Act["id"][]];
  return { id: enemyId(id(key)), name, acts: [1], role, hp, pattern: { actions, opener: [], then: { kind: "cycle", order }, swaps: [] }, triggers: [], mech: { course: { night } } };
}

export const FOES = {
  stone: enemyId(id("stone")),
  wolf: enemyId(id("wolf")),
  crow: enemyId(id("crow")),
  barrow: enemyId(id("barrow")),
  tor: enemyId(id("tor")),
};

const ENEMIES = [
  foe("stone", "Risen Stone", 30, "regular", true, [hit("Grind", 6), hit("Crush", 8, ["batter"])]),
  foe("wolf", "Wolf", 16, "regular", true, [hit("Bite", 5), hit("Leap", 4, ["reach"])]),
  // Its Peck rimes a block with its hit, and its Hoarfrost rimes two with none.
  foe("crow", "Rime Crow", 12, "regular", true, [rime("Peck", 1, 4), rime("Hoarfrost", 2), hit("Rake", 3)]),
  foe("barrow", "Barrow Wight", 12, "regular", true, [hit("Claw", 5)]),
  foe("tor", "The Great Tor", 90, "boss", false, [hit("Slam", 10, ["batter"]), hit("Grind", 7), hit("Hail", 3, undefined, 3)]),
];

/** A fight won by clearing the room: the course has no second way, so the case has no step (X4b `beats: []`). */
function fight(key: string, name: string, tier: CaseDef["tier"], enemies: readonly string[], mech?: Readonly<Record<string, Json>>): CaseDef {
  return {
    id: caseId(id(key)), name, act: 1, tier, street: false,
    place: { plate: `bg/case/${id(key)}`, mirror: false, ways: [] },
    opening: null, people: [], enemies: enemies.map((e) => ({ enemy: enemyId(id(e)), cast: null, ownStep: null })), waves: [],
    scene: { name: "The Fell", pattern: null },
    beats: [],
    optional: null, rival: null, onClose: [], followUps: [],
    ...(mech === undefined ? {} : { mech }),
  };
}

export const CASES = [
  fight("stone", "The Risen Stone", "normal", ["stone"]),
  fight("pack", "The Pack", "normal", ["wolf", "wolf"]),
  // Beside a vein: a longer seam (the case's own `mech.course.seam`).
  fight("crow", "Stone and Crow", "normal", ["stone", "crow"], { course: { seam: { metal: 2, ore: 8 } }, noise: { kind: id("barrow") } }),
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
  // No spend (X4b): a spend limit of 0 is not shown.
  spendLimit: 0, draw: 5, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10,
  missByDrunk: Array.from({ length: 11 }, () => 0), deadByDrunk: Array.from({ length: 11 }, () => 0),
  margin: null, substitution: null, pairs: false, waveOffset: 0,
  // bare 0, slate 1 (the starter, X4b `starterTier`), bluesilver 2, salt-iron 3, roots-metal 4.
  topTier: 4,
  starterTier: 1,
};

export const STARTER = ["pick", "pick", "mattock", "chisel", "swing", "grain", "brace", "brace", "wall", "lamp"];

const content: Content = {
  name: "x4b-check-cut",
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
const words: Words = { ...CHASSIS_WORDS };

/** The game, as the manifest's `pack.export` names it: the chassis's goals and ops, and the two modules (recipe step 8). */
export const game: Game = { content, rules: { ...rules, mechanics: { defining: course, risk: noise } }, statuses, words };
